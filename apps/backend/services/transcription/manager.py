import logging

from django.conf import settings

from .assemblyai import AssemblyAIProvider
from .base import (
    NonRecoverableTranscriptionError,
    RecoverableTranscriptionError,
    TranscriptionResult,
)

logger = logging.getLogger(__name__)


class TranscriptionManager:
    """
    Orchestrates transcription with AssemblyAI as primary and
    local Whisper as optional fallback.

    The primary flow is:
      1. Submit audio to AssemblyAI (non-blocking, returns transcript_id)
      2. Poll AssemblyAI for completion
      3. Fetch the completed transcript

    Fallback to local Whisper is only used when:
      - AssemblyAI returns a permanent (non-recoverable) failure
      - ENABLE_LOCAL_TRANSCRIPTION_FALLBACK is True
    """

    def __init__(
        self,
        primary_provider: AssemblyAIProvider | None = None,
    ):
        self._primary = primary_provider or AssemblyAIProvider()
        self._provider_used: str | None = None

    @property
    def provider_used(self) -> str | None:
        return self._provider_used

    def submit_audio(self, audio_path: str) -> str:
        logger.info(
            "Submitting audio to AssemblyAI for transcription",
            extra={"audio_path": audio_path},
        )
        transcript_id = self._primary.submit_audio(audio_path)
        self._provider_used = "assemblyai"
        logger.info(
            "Audio submitted to AssemblyAI",
            extra={
                "audio_path": audio_path,
                "transcript_id": transcript_id,
            },
        )
        return transcript_id

    def poll_transcript(self, transcript_id: str) -> dict:
        return self._primary.get_transcript_status(transcript_id)

    def fetch_result(self, transcript_id: str, audio_path: str) -> TranscriptionResult:
        return self._primary.get_transcript_result(transcript_id, audio_path)

    def transcribe(self, audio_path: str) -> TranscriptionResult:
        from .whisper_provider import WhisperProvider

        enabled = getattr(settings, "ENABLE_LOCAL_TRANSCRIPTION_FALLBACK", False)

        try:
            logger.info(
                "Transcription: attempting primary provider (AssemblyAI)",
                extra={"audio_path": audio_path},
            )
            transcript_id = self._primary.submit_audio(audio_path)
            self._provider_used = "assemblyai"
            logger.info(
                "Transcription: primary provider returned transcript_id",
                extra={"provider": "assemblyai", "transcript_id": transcript_id},
            )
            status = self._primary.get_transcript_status(transcript_id)
            if status["completed"] and "error" not in status:
                return self._primary.get_transcript_result(transcript_id, audio_path)
            if "error" in status:
                raise NonRecoverableTranscriptionError(
                    f"AssemblyAI permanent failure: {status.get('error')}"
                )
            raise RecoverableTranscriptionError(
                "AssemblyAI still processing (should not happen in synchronous path)"
            )
        except RecoverableTranscriptionError as exc:
            if not enabled:
                logger.warning(
                    "Primary transcription failed (recoverable) and "
                    "local fallback is disabled. Raising error.",
                    extra={"error": str(exc)},
                )
                raise
            logger.warning(
                "Primary transcription failed (recoverable). "
                "Switching to local Whisper fallback.",
                extra={"error": str(exc), "fallback_provider": "whisper"},
            )
        except NonRecoverableTranscriptionError:
            if not enabled:
                logger.warning(
                    "Primary transcription failed (non-recoverable) and "
                    "local fallback is disabled. Raising error.",
                )
                raise
            logger.warning(
                "Primary transcription failed (non-recoverable). "
                "Switching to local Whisper fallback.",
                extra={"fallback_provider": "whisper"},
            )
        except Exception as exc:
            if not enabled:
                logger.warning(
                    "Primary transcription failed (unexpected error) and "
                    "local fallback is disabled. Raising error.",
                    extra={"error": str(exc)},
                )
                raise
            logger.warning(
                "Primary transcription failed (unexpected error). "
                "Switching to local Whisper fallback.",
                extra={"error": str(exc), "fallback_provider": "whisper"},
            )

        try:
            fallback = WhisperProvider()
            result = fallback.transcribe(audio_path)
            self._provider_used = "whisper"
            logger.info(
                "Transcription: fallback provider (Whisper) completed successfully",
                extra={"provider": "whisper"},
            )
            return result
        except Exception as exc:
            logger.error(
                "Both transcription providers failed",
                extra={"error": str(exc)},
            )
            raise
