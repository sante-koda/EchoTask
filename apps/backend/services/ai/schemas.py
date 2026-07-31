from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class TaskItem(BaseModel):
    title: str = Field(..., min_length=1)
    description: str = Field(default="")
    transcript_segment_id: str
    confidence: float = Field(..., ge=0.0, le=1.0)
    owner: Optional[str] = None
    deadline: Optional[str] = None


class DecisionItem(BaseModel):
    content: str = Field(..., min_length=1)
    transcript_segment_id: str
    confidence: float = Field(..., ge=0.0, le=1.0)


class RiskItem(BaseModel):
    description: str = Field(..., min_length=1)
    transcript_segment_id: str
    confidence: float = Field(..., ge=0.0, le=1.0)


class QuestionItem(BaseModel):
    content: str = Field(..., min_length=1)
    transcript_segment_id: str
    confidence: float = Field(..., ge=0.0, le=1.0)


class FollowUpItem(BaseModel):
    content: str = Field(..., min_length=1)
    transcript_segment_id: str
    confidence: float = Field(..., ge=0.0, le=1.0)


class MeetingIntelligence(BaseModel):
    summary: str = Field(..., min_length=1)
    tasks: list[TaskItem] = Field(default_factory=list)
    decisions: list[DecisionItem] = Field(default_factory=list)
    risks: list[RiskItem] = Field(default_factory=list)
    questions: list[QuestionItem] = Field(default_factory=list)
    follow_ups: list[FollowUpItem] = Field(default_factory=list)
