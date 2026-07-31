import json
import logging
import os

from django.conf import settings

from .base import AIInsightProvider
from ..exceptions import (
    NonRecoverableAIError,
    RecoverableAIError,
)

logger = logging.getLogger(__name__)


class OllamaInsightProviderError(NonRecoverableAIError):
    pass


class OllamaInsightProvider(AIInsightProvider):

    DEFAULT_BASE_URL = "http://localhost:11434"
    DEFAULT_MODEL = "phi3:mini"

    def __init__(self):
        self.base_url = (
            getattr(settings, "OLLAMA_BASE_URL", None)
            or os.environ.get("OLLAMA_BASE_URL", self.DEFAULT_BASE_URL)
        )
        self.model_name = (
            getattr(settings, "OLLAMA_MODEL", None)
            or os.environ.get("OLLAMA_MODEL", self.DEFAULT_MODEL)
        )

    def analyze_transcript(self, transcript: str, meeting) -> str:
        logger.info(
            "Sending prompt to Ollama provider",
            extra={"model": self.model_name, "base_url": self.base_url},
        )

        import requests

        url = f"{self.base_url.rstrip('/')}/api/generate"

        payload = {
            "model": self.model_name,
            "prompt": (
                "You are an expert meeting analyst. "
                "You must always respond with valid JSON only. "
                "No markdown, no code fences, no explanatory text.\n\n"
                f"{transcript}"
            ),
            "stream": False,
            "options": {
                "temperature": 0.1,
                "num_predict": 8192,
            },
        }

        try:
            resp = requests.post(
                url,
                json=payload,
                timeout=180,
            )
            resp.raise_for_status()
        except requests.exceptions.ConnectionError as exc:
            raise RecoverableAIError(
                f"Ollama connection failed – is the server running at {self.base_url}?: {exc}"
            )
        except requests.exceptions.Timeout as exc:
            raise RecoverableAIError(
                f"Ollama request timed out: {exc}"
            )
        except requests.exceptions.HTTPError as exc:
            status = exc.response.status_code if exc.response is not None else 0
            if status in (429, 502, 503, 504):
                raise RecoverableAIError(
                    f"Ollama server transient error ({status}): {exc}"
                )
            raise NonRecoverableAIError(
                f"Ollama server error ({status}): {exc}"
            )
        except requests.exceptions.RequestException as exc:
            raise RecoverableAIError(
                f"Ollama request failed: {exc}"
            )

        try:
            data = resp.json()
        except json.JSONDecodeError as exc:
            raise NonRecoverableAIError(
                f"Ollama returned invalid JSON: {exc}"
            )

        response_text = data.get("response", "")
        if not response_text:
            raise NonRecoverableAIError("Ollama returned empty response")

        return response_text
