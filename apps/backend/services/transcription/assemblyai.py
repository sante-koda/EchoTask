import logging
import os
from pathlib import Path

from .base import (
    NonRecoverableTranscriptionError,
    RecoverableTranscriptionError,
    SegmentData,
    TranscriptionProvider,
    TranscriptionProviderError,
    TranscriptionResult,
)

logger = logging.getLogger(__name__)


class AssemblyAIProvider(TranscriptionProvider):

    MODEL = "assemblyai"

    def __init__(self):
        self.api_key = os.environ.get("ASSEMBLYAI_API_KEY")
        if not self.api_key:
            raise TranscriptionProviderError(
                "ASSEMBLYAI_API_KEY is not configured. "
                "Set the ASSEMBLYAI_API_KEY environment variable."
            )

    def transcribe(self, audio_path: str) -> TranscriptionResult:
        import assemblyai as aai

        path = Path(audio_path)
        if not path.exists():
            raise NonRecoverableTranscriptionError(
                f"Audio file not found: {audio_path}"
            )

        aai.settings.api_key = self.api_key

        logger.info(
            "Transcription started via AssemblyAI",
            extra={"audio": str(path.name)},
        )

        try:
            config = aai.TranscriptionConfig(speaker_labels=True)
            transcriber = aai.Transcriber(config=config)
            transcript = transcriber.transcribe(str(audio_path))
        except Exception as exc:
            error_str = str(exc).lower()
            if any(
                keyword in error_str
                for keyword in [
                    "429", "500", "503",
                    "timeout", "timed out",
                    "rate_limit", "rate limit",
                    "too many requests",
                    "service unavailable", "connection",
                    "internal server error",
                    "deadline exceeded",
                ]
            ):
                raise RecoverableTranscriptionError(
                    f"AssemblyAI API transient error: {exc}"
                )
            raise NonRecoverableTranscriptionError(
                f"AssemblyAI API error: {exc}"
            )

        return self._process_transcript(transcript, audio_path)

    def submit_audio(self, audio_path: str) -> str:
        import assemblyai as aai

        path = Path(audio_path)
        if not path.exists():
            raise NonRecoverableTranscriptionError(
                f"Audio file not found: {audio_path}"
            )

        aai.settings.api_key = self.api_key

        logger.info(
            "Submitting transcription job to AssemblyAI",
            extra={"audio": str(path.name)},
        )

        try:
            config = aai.TranscriptionConfig(speaker_labels=True)
            transcriber = aai.Transcriber(config=config)
            transcript = transcriber.submit(str(audio_path))
        except Exception as exc:
            error_str = str(exc).lower()
            if any(
                keyword in error_str
                for keyword in [
                    "429", "500", "503",
                    "timeout", "timed out",
                    "rate_limit", "rate limit",
                    "too many requests",
                    "service unavailable", "connection",
                    "internal server error",
                    "deadline exceeded",
                ]
            ):
                raise RecoverableTranscriptionError(
                    f"AssemblyAI submission transient error: {exc}"
                )
            raise NonRecoverableTranscriptionError(
                f"AssemblyAI submission error: {exc}"
            )

        transcript_id = transcript.id
        if not transcript_id:
            raise NonRecoverableTranscriptionError(
                "AssemblyAI returned a transcript without an ID"
            )

        logger.info(
            "Transcription job submitted",
            extra={
                "audio": str(path.name),
                "transcript_id": transcript_id,
            },
        )

        return transcript_id

    def get_transcript_status(self, transcript_id: str) -> dict:
        from assemblyai import api as aai_api
        from assemblyai import TranscriptStatus
        from assemblyai.client import Client

        client = Client.get_default()
        http_client = client.http_client

        try:
            response = aai_api.get_transcript(http_client, transcript_id)
        except Exception as exc:
            logger.warning(
                "Failed to poll AssemblyAI transcript status",
                extra={"transcript_id": transcript_id, "error": str(exc)},
            )
            raise RecoverableTranscriptionError(
                f"Failed to poll transcript {transcript_id}: {exc}"
            )

        status = response.status
        result = {
            "status": status.value,
            "transcript_id": transcript_id,
        }

        if status == TranscriptStatus.completed:
            logger.info(
                "AssemblyAI transcription completed",
                extra={"transcript_id": transcript_id},
            )
            result["transcript"] = response
            result["completed"] = True
        elif status == TranscriptStatus.error:
            error_msg = response.error or "Unknown AssemblyAI error"
            logger.error(
                "AssemblyAI transcription failed",
                extra={"transcript_id": transcript_id, "error": error_msg},
            )
            result["error"] = error_msg
            result["completed"] = True
        else:
            logger.info(
                "AssemblyAI transcription still processing",
                extra={
                    "transcript_id": transcript_id,
                    "status": status.value,
                },
            )
            result["completed"] = False

        return result

    def get_transcript_result(self, transcript_id: str, audio_path: str) -> TranscriptionResult:
        from assemblyai import api as aai_api
        from assemblyai.client import Client

        client = Client.get_default()
        http_client = client.http_client

        response = aai_api.get_transcript(http_client, transcript_id)

        from assemblyai.types import TranscriptStatus
        if response.status != TranscriptStatus.completed:
            raise RecoverableTranscriptionError(
                f"Transcript {transcript_id} is not completed (status: {response.status})"
            )

        return self._build_result_from_response(response, audio_path)

    def _build_result_from_response(self, response, audio_path: str) -> TranscriptionResult:
        word_map = self._build_word_map(response)

        segments = []
        utterances = response.utterances or []
        for i, utt in enumerate(utterances):
            confidence = self._compute_utterance_confidence(
                utt.speaker, utt.start, utt.end, word_map
            )
            segments.append(
                SegmentData(
                    segment_index=i,
                    start_time=utt.start / 1000.0,
                    end_time=utt.end / 1000.0,
                    text=utt.text.strip(),
                    speaker_label=utt.speaker,
                    confidence=confidence,
                )
            )

        if not segments:
            segments = self._make_segments_from_words(response)

        language = getattr(response, "language_code", "") or ""
        if not language and getattr(response, "json_response", None):
            language = response.json_response.get("language_code", "") or ""
        if len(language) > 2:
            language = language[:2]

        raw_output = None
        try:
            raw_output = response.dict() if hasattr(response, "dict") else None
        except Exception:
            pass

        duration = response.audio_duration or 0.0

        logger.info(
            "Transcription result fetched from AssemblyAI",
            extra={
                "transcript_id": response.id,
                "segments": len(segments),
                "duration": duration,
                "language": language,
            },
        )

        return TranscriptionResult(
            language=language or "en",
            language_probability=0.95,
            duration=duration,
            segments=segments,
            raw_output=raw_output,
            model_name=self.MODEL,
        )

    def _process_transcript(self, transcript, audio_path: str) -> TranscriptionResult:
        from assemblyai import TranscriptStatus

        if transcript.status == TranscriptStatus.error:
            error_msg = transcript.error or "Unknown AssemblyAI error"
            error_lower = error_msg.lower()
            if any(
                kw in error_lower
                for kw in [
                    "429", "500", "503",
                    "timeout", "timed out",
                ]
            ):
                raise RecoverableTranscriptionError(
                    f"AssemblyAI transcription failed (recoverable): {error_msg}"
                )
            raise NonRecoverableTranscriptionError(
                f"AssemblyAI transcription failed: {error_msg}"
            )

        return self._build_result_from_transcript(transcript)

    def _build_result_from_transcript(self, transcript) -> TranscriptionResult:
        word_map = self._build_word_map(transcript)

        segments = []
        utterances = transcript.utterances or []
        for i, utt in enumerate(utterances):
            confidence = self._compute_utterance_confidence(
                utt.speaker, utt.start, utt.end, word_map
            )
            segments.append(
                SegmentData(
                    segment_index=i,
                    start_time=utt.start / 1000.0,
                    end_time=utt.end / 1000.0,
                    text=utt.text.strip(),
                    speaker_label=utt.speaker,
                    confidence=confidence,
                )
            )

        if not segments:
            segments = self._make_segments_from_words(transcript)

        language = getattr(transcript, "language_code", "") or ""
        if not language and transcript.json_response:
            language = transcript.json_response.get("language_code", "") or ""
        if len(language) > 2:
            language = language[:2]

        raw_output = None
        try:
            raw_output = transcript.json_response if hasattr(transcript, "json_response") else None
        except Exception:
            pass

        duration = transcript.audio_duration or 0.0

        logger.info(
            "Transcription completed via AssemblyAI",
            extra={
                "segments": len(segments),
                "duration": duration,
                "language": language,
            },
        )

        return TranscriptionResult(
            language=language or "en",
            language_probability=0.95,
            duration=duration,
            segments=segments,
            raw_output=raw_output,
            model_name=self.MODEL,
        )

    @staticmethod
    def _build_word_map(transcript):
        word_map = {}
        for word in transcript.words or []:
            speaker = getattr(word, "speaker", None) or "Unknown"
            if speaker not in word_map:
                word_map[speaker] = []
            word_map[speaker].append(word)
        return word_map

    @staticmethod
    def _compute_utterance_confidence(speaker, start_ms, end_ms, word_map):
        confidences = []
        for word in word_map.get(speaker, []):
            if word.start >= start_ms and word.end <= end_ms:
                if word.confidence is not None:
                    confidences.append(word.confidence)
        if confidences:
            return sum(confidences) / len(confidences)
        return 0.0

    @staticmethod
    def _make_segments_from_words(transcript):
        segments = []
        words = transcript.words or []
        if not words:
            return segments

        chunk_size = 15
        for i in range(0, len(words), chunk_size):
            chunk = words[i : i + chunk_size]
            speaker = getattr(chunk[0], "speaker", None) or "Speaker Unknown"
            start = chunk[0].start / 1000.0
            end = chunk[-1].end / 1000.0
            text = " ".join(w.text for w in chunk).strip()
            confidences = [w.confidence for w in chunk if w.confidence is not None]
            avg_conf = sum(confidences) / len(confidences) if confidences else 0.0
            segments.append(
                SegmentData(
                    segment_index=len(segments),
                    start_time=start,
                    end_time=end,
                    text=text,
                    speaker_label=speaker,
                    confidence=avg_conf,
                )
            )
        return segments
