import json
import logging
import re

from ..exceptions import JSONParseError

logger = logging.getLogger(__name__)


def _strip_code_fences(raw: str) -> str:
    cleaned = raw.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.strip("`")
        if cleaned.startswith("json"):
            cleaned = cleaned[4:]
        cleaned = cleaned.strip()
    return cleaned


def _attempt_repair(raw: str) -> str | None:
    repaired = raw.strip()

    if not repaired:
        return None

    if repaired.startswith("```"):
        repaired = _strip_code_fences(repaired)

    if not (repaired.startswith("{") or repaired.startswith("[")):
        brace_idx = repaired.find("{")
        if brace_idx == -1:
            return None
        repaired = repaired[brace_idx:]

    last_brace = repaired.rfind("}")
    if last_brace == -1:
        return None
    repaired = repaired[: last_brace + 1]

    trailing_comma = re.sub(r",\s*}", "}", repaired)
    trailing_comma = re.sub(r",\s*\]", "]", trailing_comma)

    try:
        json.loads(trailing_comma)
        return trailing_comma
    except json.JSONDecodeError:
        pass

    single_quote_fixed = re.sub(r"(?<!\\)'", '"', trailing_comma)
    single_quote_fixed = re.sub(r'"(True|False|None)"', r'\1', single_quote_fixed)
    try:
        json.loads(single_quote_fixed)
        return single_quote_fixed
    except json.JSONDecodeError:
        pass

    return None


def parse_json_response(raw: str) -> dict:
    cleaned = _strip_code_fences(raw)

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        pass

    logger.info("Initial JSON parse failed, attempting repair")

    repaired = _attempt_repair(raw)
    if repaired is not None:
        logger.info("JSON repair succeeded")
        return json.loads(repaired)

    raise JSONParseError(
        "Failed to parse provider response as JSON after repair attempt"
    )


def parse_and_repair_json(raw: str) -> dict:
    return parse_json_response(raw)
