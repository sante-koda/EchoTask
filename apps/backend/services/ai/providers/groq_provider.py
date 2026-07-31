import logging
import os
from typing import Optional

from django.conf import settings

from .base import AIInsightProvider
from ..exceptions import (
    NonRecoverableAIError,
    RecoverableAIError,
)

logger = logging.getLogger(__name__)


class GroqInsightProviderError(NonRecoverableAIError):
    pass


class GroqInsightProvider(AIInsightProvider):

    DEFAULT_MODEL = "llama-3.3-70b-versatile"
    MAX_TRANSCRIPT_CHARS = 8000

    def __init__(self):
        self.api_key = getattr(settings, "GROQ_API_KEY", None) or os.environ.get("GROQ_API_KEY")
        if not self.api_key:
            raise GroqInsightProviderError(
                "GROQ_API_KEY is not configured. Set the GROQ_API_KEY environment variable."
            )
        self.model_name = (
            getattr(settings, "GROQ_MODEL", None)
            or os.environ.get("GROQ_MODEL", self.DEFAULT_MODEL)
        )
        self._client = None

    @property
    def client(self):
        if self._client is None:
            try:
                from groq import Groq
                self._client = Groq(api_key=self.api_key)
            except ImportError:
                raise GroqInsightProviderError(
                    "groq package is not installed. Install it with: pip install groq"
                )
            except Exception as exc:
                raise GroqInsightProviderError(
                    f"Failed to initialize Groq client: {exc}"
                )
        return self._client

    def _truncate_prompt(self, prompt: str) -> str:
        transcript_marker = "\n\nTranscript:\n\n"
        idx = prompt.find(transcript_marker)
        if idx == -1:
            return prompt

        prefix = prompt[: idx + len(transcript_marker)]
        transcript_text = prompt[idx + len(transcript_marker) :]

        if len(transcript_text) <= self.MAX_TRANSCRIPT_CHARS:
            return prompt

        segments = transcript_text.split("\n\n")

        first_budget = int(self.MAX_TRANSCRIPT_CHARS * 0.6)
        last_budget = self.MAX_TRANSCRIPT_CHARS - first_budget

        first_segments = []
        first_chars = 0
        for s in segments:
            if first_chars + len(s) > first_budget and first_segments:
                break
            first_segments.append(s)
            first_chars += len(s)

        last_segments = []
        last_chars = 0
        for s in reversed(segments):
            if last_chars + len(s) > last_budget and last_segments:
                break
            last_segments.append(s)
            last_chars += len(s)
        last_segments.reverse()

        truncated = (
            "\n\n".join(first_segments)
            + "\n\n[... transcript truncated to fit token budget ...]\n\n"
            + "\n\n".join(last_segments)
        )

        logger.warning(
            "Groq transcript truncated from %s to %s chars",
            len(transcript_text),
            len(truncated),
        )

        return prefix + truncated

    def analyze_transcript(self, transcript: str, meeting) -> str:
        logger.info(
            "Sending prompt to Groq provider",
            extra={"model": self.model_name},
        )

        transcript = self._truncate_prompt(transcript)

        try:
            response = self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {
                        "role": "system",
                        "content": "You are an expert meeting analyst. "
                        "You must always respond with valid JSON only. "
                        "No markdown, no code fences, no explanatory text.",
                    },
                    {"role": "user", "content": transcript},
                ],
                temperature=0.1,
                max_tokens=8192,
                timeout=120,
            )
        except Exception as exc:
            error_str = str(exc).lower()
            if any(
                kw in error_str
                for kw in [
                    "timeout", "timed out", "rate_limit", "rate limit",
                    "too many requests", "quota", "insufficient_quota",
                    "service unavailable", "connection", "server error",
                    "500", "502", "503",
                ]
            ):
                raise RecoverableAIError(
                    f"Groq API transient error: {exc}"
                )
            if any(
                kw in error_str
                for kw in [
                    "invalid_api_key", "invalid request", "invalid_model",
                    "bad_request", "content_filter", "authentication",
                    "401", "403", "400",
                ]
            ):
                raise NonRecoverableAIError(
                    f"Groq API non-recoverable error: {exc}"
                )
            raise RecoverableAIError(
                f"Groq API error (assuming recoverable): {exc}"
            )

        choice = response.choices[0] if response.choices else None
        if not choice or not choice.message or not choice.message.content:
            raise NonRecoverableAIError("Groq returned empty response")

        return choice.message.content
