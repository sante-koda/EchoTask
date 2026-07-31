import logging
from typing import Optional

from .exceptions import (
    AIProviderError,
    AllProvidersFailed,
    NonRecoverableAIError,
    RecoverableAIError,
    ValidationError,
)
from .parsers.json_parser import parse_and_repair_json
from .prompt_engine import PromptEngine
from .providers.base import AIInsightProvider
from .providers.gemini_provider import GeminiInsightProvider
from .providers.groq_provider import GroqInsightProvider
from .providers.ollama_provider import OllamaInsightProvider
from .validators.insight_validator import validate_insight_response

logger = logging.getLogger(__name__)

CHUNK_MAX_CHARS = 80000


class InsightManager:

    def __init__(self):
        self._providers: list[AIInsightProvider] = []
        self._provider_used: Optional[str] = None

    @property
    def provider_used(self) -> Optional[str]:
        return self._provider_used

    def _load_providers(self):
        providers = []

        try:
            providers.append(("Groq", GroqInsightProvider()))
        except AIProviderError as e:
            logger.warning("Groq provider not available: %s", e)

        try:
            providers.append(("Gemini", GeminiInsightProvider()))
        except AIProviderError as e:
            logger.warning("Gemini provider not available: %s", e)

        try:
            providers.append(("Ollama", OllamaInsightProvider()))
        except AIProviderError as e:
            logger.warning("Ollama provider not available: %s", e)

        if not providers:
            raise AllProvidersFailed("No AI insight providers could be initialized")

        return providers

    def generate(
        self,
        transcript_segments: list[dict],
        meeting_title: str,
        meeting_description: str = "",
    ) -> dict:
        engine = PromptEngine()
        segments = sorted(transcript_segments, key=lambda s: s["segment_index"])

        total_chars = sum(len(s["text"]) for s in segments)

        if total_chars <= CHUNK_MAX_CHARS:
            prompt = engine.build_analysis_prompt(
                meeting_title=meeting_title,
                meeting_description=meeting_description,
                transcript_segments=segments,
            )
            return self._execute_with_failover(prompt, engine)

        logger.info("Transcript too large (%s chars), splitting into chunks", total_chars)

        chunks = self._split_into_chunks(segments, CHUNK_MAX_CHARS)
        chunk_results = []

        for i, chunk in enumerate(chunks):
            logger.info("Processing chunk %s/%s (%s segments)", i + 1, len(chunks), len(chunk))
            prompt = engine.build_analysis_prompt(
                meeting_title=f"{meeting_title} (Part {i + 1}/{len(chunks)})",
                meeting_description=meeting_description,
                transcript_segments=chunk,
            )
            result = self._execute_with_failover(prompt, engine)
            chunk_results.append(result)

        return self._merge_chunk_results(chunk_results, engine)

    def _execute_with_failover(self, prompt: str, engine: PromptEngine) -> dict:
        providers = self._load_providers()

        for name, provider in providers:
            logger.info("Using %s provider", name)
            try:
                raw = provider.analyze_transcript(prompt, meeting=None)
            except NonRecoverableAIError as e:
                logger.warning("%s non-recoverable error: %s", name, e)
                continue
            except RecoverableAIError as e:
                logger.warning("%s unavailable: %s", name, e)
                logger.info("Falling back from %s", name)
                continue
            except Exception as e:
                logger.warning("%s unexpected error: %s", name, e)
                logger.info("Falling back from %s", name)
                continue

            try:
                parsed = parse_and_repair_json(raw)
                validated = validate_insight_response(raw)
                self._provider_used = name
                logger.info("%s succeeded", name)
                return {
                    "summary": validated.summary,
                    "tasks": [t.model_dump() for t in validated.tasks],
                    "decisions": [d.model_dump() for d in validated.decisions],
                    "risks": [r.model_dump() for r in validated.risks],
                    "questions": [q.model_dump() for q in validated.questions],
                    "follow_ups": [f.model_dump() for f in validated.follow_ups],
                    "prompt_version": engine.get_prompt_version(),
                }
            except (ValidationError) as e:
                logger.warning("%s validation failed: %s", name, e)
                continue

        raise AllProvidersFailed("All AI insight providers failed")

    def _split_into_chunks(
        self, segments: list[dict], max_chars: int
    ) -> list[list[dict]]:
        chunks = []
        current_chunk = []
        current_size = 0

        for seg in segments:
            seg_size = len(seg["text"])
            if current_size + seg_size > max_chars and current_chunk:
                chunks.append(current_chunk)
                current_chunk = []
                current_size = 0
            current_chunk.append(seg)
            current_size += seg_size

        if current_chunk:
            chunks.append(current_chunk)

        return chunks

    def _deduplicate_items(self, items: list[dict], key: str) -> list[dict]:
        seen = {}
        result = []
        for item in items:
            seg_id = item.get(key)
            if seg_id in seen:
                existing = seen[seg_id]
                if item.get("confidence", 0) > existing.get("confidence", 0):
                    seen[seg_id] = item
            else:
                seen[seg_id] = item
        return list(seen.values())

    def _merge_chunk_results(
        self, results: list[dict], engine: PromptEngine
    ) -> dict:
        all_tasks = []
        all_decisions = []
        all_risks = []
        all_questions = []
        all_follow_ups = []
        summary_parts = []

        for result in results:
            all_tasks.extend(result.get("tasks", []))
            all_decisions.extend(result.get("decisions", []))
            all_risks.extend(result.get("risks", []))
            all_questions.extend(result.get("questions", []))
            all_follow_ups.extend(result.get("follow_ups", []))
            summary_parts.append(result.get("summary", ""))

        merged_summary = "\n\n".join(summary_parts)

        return {
            "summary": merged_summary,
            "tasks": self._deduplicate_items(all_tasks, "transcript_segment_id"),
            "decisions": self._deduplicate_items(all_decisions, "transcript_segment_id"),
            "risks": self._deduplicate_items(all_risks, "transcript_segment_id"),
            "questions": self._deduplicate_items(all_questions, "transcript_segment_id"),
            "follow_ups": self._deduplicate_items(all_follow_ups, "transcript_segment_id"),
            "prompt_version": engine.get_prompt_version(),
        }
