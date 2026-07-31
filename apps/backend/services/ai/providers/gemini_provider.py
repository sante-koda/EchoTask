import logging
import os

from django.conf import settings

from .base import AIInsightProvider
from ..exceptions import (
    NonRecoverableAIError,
    RecoverableAIError,
)

logger = logging.getLogger(__name__)


class GeminiInsightProviderError(NonRecoverableAIError):
    pass


class GeminiInsightProvider(AIInsightProvider):

    DEFAULT_MODEL = "gemini-2.5-flash"

    def __init__(self):
        self.api_key = getattr(settings, "GEMINI_API_KEY", None) or os.environ.get("GEMINI_API_KEY")
        if not self.api_key:
            raise GeminiInsightProviderError(
                "GEMINI_API_KEY is not configured. Set the GEMINI_API_KEY environment variable."
            )
        self.model_name = (
            getattr(settings, "GEMINI_MODEL", None)
            or os.environ.get("GEMINI_MODEL", self.DEFAULT_MODEL)
        )
        self._client = None

    @property
    def client(self):
        if self._client is None:
            try:
                from google import genai
                self._client = genai.Client(api_key=self.api_key)
            except ImportError:
                raise GeminiInsightProviderError(
                    "google-genai package is not installed."
                )
            except Exception as exc:
                raise GeminiInsightProviderError(
                    f"Failed to initialize Gemini client: {exc}"
                )
        return self._client

    def analyze_transcript(self, transcript: str, meeting) -> str:
        import google.genai.errors as genai_errors

        logger.info(
            "Sending prompt to Gemini provider",
            extra={"model": self.model_name},
        )

        try:
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=transcript,
                config={
                    "max_output_tokens": 8192,
                    "temperature": 0.1,
                    "httpOptions": {"timeout": 120_000},
                },
            )
        except genai_errors.ClientError as exc:
            error_str = str(exc)
            if "429" in error_str or "Too Many Requests" in error_str:
                raise RecoverableAIError(f"Gemini rate limit exceeded: {exc}")
            if "403" in error_str or "PERMISSION_DENIED" in error_str:
                raise NonRecoverableAIError(
                    f"Gemini permission denied – check API key: {exc}"
                )
            if "400" in error_str or "INVALID_ARGUMENT" in error_str:
                raise NonRecoverableAIError(f"Gemini invalid request: {exc}")
            raise RecoverableAIError(f"Gemini client error: {exc}")
        except genai_errors.ServerError as exc:
            raise RecoverableAIError(f"Gemini server error: {exc}")
        except genai_errors.APIError as exc:
            raise RecoverableAIError(f"Gemini API error: {exc}")
        except Exception as exc:
            raise RecoverableAIError(f"Unexpected Gemini error: {exc}")

        if not response.text:
            raise NonRecoverableAIError("Gemini returned empty response")

        return response.text
