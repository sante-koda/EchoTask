import logging
import os
import time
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


class WhisperProvider(TranscriptionProvider):

    MODEL = "faster-whisper"

    def __init__(self):
        self.model_size = os.environ.get("WHISPER_MODEL_SIZE", "base.en")
        self.device = os.environ.get("WHISPER_DEVICE", "cpu")
        self.compute_type = os.environ.get("WHISPER_COMPUTE_TYPE", "int8")
        self._model = None

    def _get_model(self):
        if self._model is None:
            try:
                from faster_whisper import WhisperModel
            except ImportError:
                raise TranscriptionProviderError(
                    "faster-whisper is not installed. "
                    "Run: uv add faster-whisper"
                )
            logger.info(
                "Loading Whisper model",
                extra={
                    "model_size": self.model_size,
                    "device": self.device,
                    "compute_type": self.compute_type,
                },
            )
            start = time.time()
            self._model = WhisperModel(
                self.model_size,
                device=self.device,
                compute_type=self.compute_type,
            )
            elapsed = time.time() - start
            logger.info(
                "Whisper model loaded",
                extra={
                    "model_size": self.model_size,
                    "load_time_seconds": round(elapsed, 2),
                },
            )
        return self._model

    def transcribe(self, audio_path: str) -> TranscriptionResult:
        path = Path(audio_path)
        if not path.exists():
            raise NonRecoverableTranscriptionError(
                f"Audio file not found: {audio_path}"
            )

        logger.info(
            "Local Whisper transcription starting",
            extra={"audio": str(path.name), "model": self.model_size},
        )

        model = self._get_model()

        try:
            start = time.time()
            segments_gen, info = model.transcribe(
                str(audio_path),
                beam_size=5,
                vad_filter=True,
                vad_parameters=dict(
                    min_silence_duration_ms=500,
                    threshold=0.5,
                ),
            )
            segments = list(segments_gen)
            elapsed = time.time() - start
        except Exception as exc:
            error_str = str(exc).lower()
            if any(
                kw in error_str
                for kw in ["out of memory", "cuda", "oom", "no space"]
            ):
                raise RecoverableTranscriptionError(
                    f"Whisper local resource error: {exc}"
                )
            raise NonRecoverableTranscriptionError(
                f"Whisper transcription failed: {exc}"
            )

        language = info.language or "en"
        duration = info.duration or 0.0

        segment_data = []
        for i, seg in enumerate(segments):
            segment_data.append(
                SegmentData(
                    segment_index=i,
                    start_time=seg.start,
                    end_time=seg.end,
                    text=seg.text.strip(),
                    speaker_label="Speaker Unknown",
                    confidence=seg.avg_logprob if hasattr(seg, "avg_logprob") else 0.0,
                )
            )

        logger.info(
            "Local Whisper transcription completed",
            extra={
                "segments": len(segment_data),
                "duration": duration,
                "language": language,
                "model": self.model_size,
                "processing_time_seconds": round(elapsed, 2),
            },
        )

        return TranscriptionResult(
            language=language,
            language_probability=getattr(info, "language_probability", 0.0) or 0.0,
            duration=duration,
            segments=segment_data,
            raw_output=None,
            model_name=f"{self.MODEL}:{self.model_size}",
        )
