import logging

from django.conf import settings

from .base import TranscriptionProvider
from .factory import create_transcription_provider

logger = logging.getLogger(__name__)


def select_transcription_provider(file_size_bytes: int) -> TranscriptionProvider:
    provider_setting = getattr(settings, "TRANSCRIPTION_PROVIDER", "assemblyai")

    logger.info(
        "Selecting transcription provider",
        extra={
            "file_size_bytes": file_size_bytes,
            "provider": provider_setting,
        },
    )

    return create_transcription_provider(provider_setting)
