import logging
from typing import Optional

from ..exceptions import ValidationError
from ..parsers.json_parser import parse_json_response
from ..schemas import MeetingIntelligence

logger = logging.getLogger(__name__)


def validate_schema(data: dict) -> MeetingIntelligence:
    try:
        return MeetingIntelligence.model_validate(data)
    except Exception as exc:
        raise ValidationError(f"Schema validation failed: {exc}")


def business_validation(insight: MeetingIntelligence) -> None:
    errors = []

    for task in insight.tasks:
        if task.confidence < 0.0 or task.confidence > 1.0:
            errors.append(f"Task '{task.title}' has invalid confidence {task.confidence}")

    for decision in insight.decisions:
        if decision.confidence < 0.0 or decision.confidence > 1.0:
            errors.append(f"Decision has invalid confidence {decision.confidence}")

    for risk in insight.risks:
        if risk.confidence < 0.0 or risk.confidence > 1.0:
            errors.append(f"Risk has invalid confidence {risk.confidence}")

    for question in insight.questions:
        if question.confidence < 0.0 or question.confidence > 1.0:
            errors.append(f"Question has invalid confidence {question.confidence}")

    for follow_up in insight.follow_ups:
        if follow_up.confidence < 0.0 or follow_up.confidence > 1.0:
            errors.append(f"Follow-up has invalid confidence {follow_up.confidence}")

    if errors:
        raise ValidationError("Business validation failed", details=errors)


def validate_insight_response(raw_response: str) -> MeetingIntelligence:
    data = parse_json_response(raw_response)
    insight = validate_schema(data)
    business_validation(insight)
    return insight
