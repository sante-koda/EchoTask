import logging

from django.conf import settings

from .assemblyai import AssemblyAIProvider
from .base import TranscriptionProvider, TranscriptionProviderError

logger = logging.getLogger(__name__)

_PROVIDER_REGISTRY = {
    "assemblyai": AssemblyAIProvider,
}


def create_transcription_provider(provider_name: str | None = None) -> TranscriptionProvider:
    name = provider_name or getattr(settings, "TRANSCRIPTION_PROVIDER", "assemblyai")

    provider_class = _PROVIDER_REGISTRY.get(name)
    if provider_class is None:
        raise TranscriptionProviderError(
            f"Unknown transcription provider: '{name}'. "
            f"Available providers: {', '.join(_PROVIDER_REGISTRY)}"
        )

    logger.info("Creating transcription provider", extra={"provider": name})
    return provider_class()
