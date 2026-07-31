from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Optional


class TranscriptionProviderError(Exception):
    pass


class RecoverableTranscriptionError(TranscriptionProviderError):
    pass


class NonRecoverableTranscriptionError(TranscriptionProviderError):
    pass


@dataclass
class SegmentData:
    segment_index: int
    start_time: float
    end_time: float
    text: str
    speaker_label: str = "Speaker Unknown"
    confidence: float = 0.0


@dataclass
class TranscriptionResult:
    language: str
    language_probability: float
    duration: float
    segments: list[SegmentData]
    raw_output: Optional[dict] = None
    model_name: str = ""


class TranscriptionProvider(ABC):

    @abstractmethod
    def transcribe(self, audio_path: str) -> TranscriptionResult:
        ...
