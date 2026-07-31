import json
from unittest.mock import MagicMock, patch

from django.test import TestCase

from services.ai.exceptions import (
    NonRecoverableAIError,
    RecoverableAIError,
)
from services.ai.parsers.json_parser import parse_and_repair_json, parse_json_response
from services.ai.validators.insight_validator import validate_insight_response


class JSONParserTest(TestCase):

    def test_parse_valid_json(self):
        data = {"summary": "test", "tasks": [], "decisions": [], "risks": [], "questions": [], "follow_ups": []}
        raw = json.dumps(data)
        result = parse_json_response(raw)
        self.assertEqual(result["summary"], "test")

    def test_parse_json_with_code_fences(self):
        raw = '```json\n{"summary": "test", "tasks": [], "decisions": [], "risks": [], "questions": [], "follow_ups": []}\n```'
        result = parse_json_response(raw)
        self.assertEqual(result["summary"], "test")

    def test_parse_json_with_trailing_comma_repair(self):
        raw = '{"summary": "test", "tasks": [], "decisions": [], "risks": [], "questions": [], "follow_ups": [],}'
        result = parse_json_response(raw)
        self.assertEqual(result["summary"], "test")

    def test_parse_invalid_json_raises(self):
        raw = "not json at all"
        with self.assertRaises(Exception):
            parse_json_response(raw)

    def test_parse_and_repair_json_with_extra_text(self):
        raw = 'Here is the result:\n\n{"summary": "test", "tasks": [], "decisions": [], "risks": [], "questions": [], "follow_ups": []}'
        result = parse_and_repair_json(raw)
        self.assertEqual(result["summary"], "test")


class ValidationTest(TestCase):

    def test_valid_insight_passes(self):
        raw = json.dumps({
            "summary": "Meeting summary",
            "tasks": [{"title": "Task 1", "transcript_segment_id": "seg-1", "confidence": 0.9}],
            "decisions": [{"content": "Decision 1", "transcript_segment_id": "seg-2", "confidence": 0.8}],
            "risks": [{"description": "Risk 1", "transcript_segment_id": "seg-3", "confidence": 0.5}],
            "questions": [{"content": "Question 1", "transcript_segment_id": "seg-4", "confidence": 0.3}],
            "follow_ups": [{"content": "Follow up 1", "transcript_segment_id": "seg-5", "confidence": 0.7}],
        })
        insight = validate_insight_response(raw)
        self.assertEqual(insight.summary, "Meeting summary")
        self.assertEqual(len(insight.tasks), 1)
        self.assertEqual(len(insight.decisions), 1)
        self.assertEqual(len(insight.risks), 1)
        self.assertEqual(len(insight.questions), 1)
        self.assertEqual(len(insight.follow_ups), 1)

    def test_missing_summary_rejected(self):
        raw = json.dumps({
            "tasks": [],
            "decisions": [],
            "risks": [],
            "questions": [],
            "follow_ups": [],
        })
        with self.assertRaises(Exception):
            validate_insight_response(raw)

    def test_invalid_confidence_rejected(self):
        raw = json.dumps({
            "summary": "Summary",
            "tasks": [{"title": "Task", "transcript_segment_id": "seg-1", "confidence": 1.5}],
            "decisions": [],
            "risks": [],
            "questions": [],
            "follow_ups": [],
        })
        with self.assertRaises(Exception):
            validate_insight_response(raw)

    def test_invalid_task_structure_rejected(self):
        raw = json.dumps({
            "summary": "Summary",
            "tasks": [{"bad_field": "value"}],
            "decisions": [],
            "risks": [],
            "questions": [],
            "follow_ups": [],
        })
        with self.assertRaises(Exception):
            validate_insight_response(raw)

    def test_empty_arrays_accepted(self):
        raw = json.dumps({
            "summary": "Summary only",
            "tasks": [],
            "decisions": [],
            "risks": [],
            "questions": [],
            "follow_ups": [],
        })
        insight = validate_insight_response(raw)
        self.assertEqual(insight.summary, "Summary only")
        self.assertEqual(len(insight.tasks), 0)


class GroqProviderTest(TestCase):

    @patch("services.ai.providers.groq_provider.GroqInsightProvider.client")
    def test_groq_success(self, mock_client):
        mock_chat = MagicMock()
        mock_choice = MagicMock()
        mock_choice.message.content = json.dumps({
            "summary": "Test summary",
            "tasks": [],
            "decisions": [],
            "risks": [],
            "questions": [],
            "follow_ups": [],
        })
        mock_chat.choices = [mock_choice]
        mock_client.chat.completions.create.return_value = mock_chat

        from services.ai.providers.groq_provider import GroqInsightProvider

        with patch.object(GroqInsightProvider, "__init__", return_value=None):
            provider = GroqInsightProvider()
            provider.api_key = "test-key"
            provider.model_name = "llama-3.3-70b-versatile"
            provider._client = mock_client

            result = provider.analyze_transcript("test transcript", None)
            self.assertIn("Test summary", result)

    @patch("services.ai.providers.groq_provider.GroqInsightProvider.client")
    def test_groq_timeout(self, mock_client):
        from groq import APIError
        mock_request = MagicMock()
        mock_client.chat.completions.create.side_effect = APIError("timeout error", request=mock_request, body=None)

        from services.ai.providers.groq_provider import GroqInsightProvider

        with patch.object(GroqInsightProvider, "__init__", return_value=None):
            provider = GroqInsightProvider()
            provider.api_key = "test-key"
            provider.model_name = "llama-3.3-70b-versatile"
            provider._client = mock_client

            with self.assertRaises(RecoverableAIError):
                provider.analyze_transcript("test", None)

    @patch("services.ai.providers.groq_provider.GroqInsightProvider.client")
    def test_groq_quota_exceeded(self, mock_client):
        from groq import RateLimitError
        mock_httpx_response = MagicMock()
        mock_httpx_response.status_code = 429
        mock_client.chat.completions.create.side_effect = RateLimitError(
            "rate limit exceeded", response=mock_httpx_response, body={}
        )

        from services.ai.providers.groq_provider import GroqInsightProvider

        with patch.object(GroqInsightProvider, "__init__", return_value=None):
            provider = GroqInsightProvider()
            provider.api_key = "test-key"
            provider.model_name = "llama-3.3-70b-versatile"
            provider._client = mock_client

            with self.assertRaises(RecoverableAIError):
                provider.analyze_transcript("test", None)

    @patch("services.ai.providers.groq_provider.GroqInsightProvider.client")
    def test_groq_malformed_json(self, mock_client):
        mock_chat = MagicMock()
        mock_choice = MagicMock()
        mock_choice.message.content = "not valid json"
        mock_chat.choices = [mock_choice]
        mock_client.chat.completions.create.return_value = mock_chat

        from services.ai.providers.groq_provider import GroqInsightProvider

        with patch.object(GroqInsightProvider, "__init__", return_value=None):
            provider = GroqInsightProvider()
            provider.api_key = "test-key"
            provider.model_name = "llama-3.3-70b-versatile"
            provider._client = mock_client

            result = provider.analyze_transcript("test", None)
            self.assertEqual(result, "not valid json")


class GeminiProviderTest(TestCase):

    @patch("services.ai.providers.gemini_provider.GeminiInsightProvider.client")
    def test_gemini_success(self, mock_client):
        mock_response = MagicMock()
        mock_response.text = json.dumps({
            "summary": "Gemini summary",
            "tasks": [],
            "decisions": [],
            "risks": [],
            "questions": [],
            "follow_ups": [],
        })
        mock_client.models.generate_content.return_value = mock_response

        from services.ai.providers.gemini_provider import GeminiInsightProvider

        with patch.object(GeminiInsightProvider, "__init__", return_value=None):
            provider = GeminiInsightProvider()
            provider.api_key = "test-key"
            provider.model_name = "gemini-2.5-flash"
            provider._client = mock_client

            result = provider.analyze_transcript("test", None)
            self.assertIn("Gemini summary", result)

    @patch("services.ai.providers.gemini_provider.GeminiInsightProvider.client")
    def test_gemini_auth_failure(self, mock_client):
        import google.genai.errors as genai_errors
        mock_response = MagicMock()
        mock_response.status_code = 403
        mock_client.models.generate_content.side_effect = genai_errors.ClientError(
            code=403, response_json={"error": {"message": "PERMISSION_DENIED"}}, response=mock_response
        )

        from services.ai.providers.gemini_provider import GeminiInsightProvider

        with patch.object(GeminiInsightProvider, "__init__", return_value=None):
            provider = GeminiInsightProvider()
            provider.api_key = "bad-key"
            provider.model_name = "gemini-2.5-flash"
            provider._client = mock_client

            with self.assertRaises(NonRecoverableAIError):
                provider.analyze_transcript("test", None)


class OllamaProviderTest(TestCase):

    @patch("requests.post")
    def test_ollama_success(self, mock_post):
        mock_response = MagicMock()
        mock_response.json.return_value = {"response": json.dumps({
            "summary": "Ollama summary",
            "tasks": [],
            "decisions": [],
            "risks": [],
            "questions": [],
            "follow_ups": [],
        })}
        mock_response.raise_for_status.return_value = None
        mock_post.return_value = mock_response

        from services.ai.providers.ollama_provider import OllamaInsightProvider

        provider = OllamaInsightProvider()
        provider.base_url = "http://localhost:11434"
        provider.model_name = "phi3:mini"

        result = provider.analyze_transcript("test", None)
        self.assertIn("Ollama summary", result)

    @patch("requests.post")
    def test_ollama_unavailable(self, mock_post):
        from requests.exceptions import ConnectionError
        mock_post.side_effect = ConnectionError("Connection refused")

        from services.ai.providers.ollama_provider import OllamaInsightProvider

        provider = OllamaInsightProvider()
        provider.base_url = "http://localhost:11434"
        provider.model_name = "phi3:mini"

        with self.assertRaises(RecoverableAIError):
            provider.analyze_transcript("test", None)


class FailoverTest(TestCase):

    def test_groq_to_gemini_failover(self):
        from services.ai.manager import InsightManager

        manager = InsightManager()

        segments = [
            {"id": "seg-1", "segment_index": 0, "start_time": 0.0, "end_time": 1.0,
             "text": "Let's discuss the project.", "speaker_label": "Alice", "confidence": 0.99}
        ]

        with patch.object(manager, "_execute_with_failover") as mock_execute:
            mock_execute.return_value = {
                "summary": "Summary",
                "tasks": [],
                "decisions": [],
                "risks": [],
                "questions": [],
                "follow_ups": [],
                "prompt_version": "2.0",
            }
            result = manager.generate(segments, "Test Meeting")
            self.assertEqual(result["summary"], "Summary")
            mock_execute.assert_called_once()

    def test_all_providers_fail_gracefully(self):
        from services.ai.manager import InsightManager

        manager = InsightManager()
        segments = [
            {"id": "seg-1", "segment_index": 0, "start_time": 0.0, "end_time": 1.0,
             "text": "Hello", "speaker_label": "Alice", "confidence": 0.99}
        ]

        with patch.object(manager, "_load_providers") as mock_load:
            mock_provider = MagicMock()
            mock_provider.analyze_transcript.side_effect = RecoverableAIError("failed")
            mock_load.return_value = [("MockProv", mock_provider)]

            with self.assertRaises(Exception):
                manager.generate(segments, "Test")
