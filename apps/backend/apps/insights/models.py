import uuid

from django.conf import settings
from django.db import models


class MeetingInsight(models.Model):
    class ProcessingStatus(models.TextChoices):
        TRANSCRIBED = "transcribed", "Transcribed"
        AI_PENDING = "ai_pending", "AI Pending"
        ANALYZING = "analyzing", "Analyzing"
        VALIDATING = "validating", "Validating"
        INSIGHTS_READY = "insights_ready", "Insights Ready"
        FAILED = "failed", "Failed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    meeting = models.ForeignKey(
        "meetings.Meeting", on_delete=models.CASCADE, related_name="insights"
    )
    summary = models.TextField(blank=True, default="")
    processing_status = models.CharField(
        max_length=20, choices=ProcessingStatus.choices, default=ProcessingStatus.AI_PENDING
    )
    model_used = models.CharField(max_length=100, blank=True, default="")
    prompt_version = models.CharField(max_length=20, blank=True, default="")
    processing_started_at = models.DateTimeField(null=True, blank=True)
    processing_completed_at = models.DateTimeField(null=True, blank=True)
    processing_duration = models.FloatField(null=True, blank=True)
    error_message = models.TextField(blank=True, default="")
    retry_count = models.IntegerField(default=0)
    failure_timestamp = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "meeting_insights"
        ordering = ["-created_at"]
        verbose_name = "Meeting Insight"
        verbose_name_plural = "Meeting Insights"
        indexes = [
            models.Index(fields=["meeting"]),
            models.Index(fields=["processing_status"]),
        ]

    def __str__(self):
        return f"Insight for {self.meeting_id}"


class ExtractedTask(models.Model):
    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"

    class EmailStatus(models.TextChoices):
        PENDING = "pending", "Pending"
        SENT = "sent", "Sent"
        FAILED = "failed", "Failed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    meeting = models.ForeignKey(
        "meetings.Meeting", on_delete=models.CASCADE, related_name="extracted_tasks"
    )
    transcript_segment = models.ForeignKey(
        "meetings.TranscriptSegment", on_delete=models.SET_NULL, null=True, blank=True
    )
    title = models.CharField(max_length=500)
    description = models.TextField(blank=True, default="")
    owner = models.CharField(max_length=200, blank=True, default="")
    deadline = models.CharField(max_length=100, blank=True, default="")
    confidence = models.FloatField()
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.DRAFT
    )
    assignee_email = models.EmailField(max_length=254, blank=True, default="")
    email_status = models.CharField(
        max_length=20, choices=EmailStatus.choices, default=EmailStatus.PENDING
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "extracted_tasks"
        ordering = ["-created_at"]
        verbose_name = "Extracted Task"
        verbose_name_plural = "Extracted Tasks"

    def __str__(self):
        return self.title


class StatusMixin(models.Model):
    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"

    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.DRAFT
    )

    class Meta:
        abstract = True


class Decision(StatusMixin):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    meeting = models.ForeignKey(
        "meetings.Meeting", on_delete=models.CASCADE, related_name="decisions"
    )
    transcript_segment = models.ForeignKey(
        "meetings.TranscriptSegment", on_delete=models.SET_NULL, null=True, blank=True
    )
    content = models.TextField()
    confidence = models.FloatField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "decisions"
        ordering = ["-created_at"]
        verbose_name = "Decision"
        verbose_name_plural = "Decisions"

    def __str__(self):
        return self.content[:80]


class Risk(StatusMixin):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    meeting = models.ForeignKey(
        "meetings.Meeting", on_delete=models.CASCADE, related_name="risks"
    )
    transcript_segment = models.ForeignKey(
        "meetings.TranscriptSegment", on_delete=models.SET_NULL, null=True, blank=True
    )
    description = models.TextField()
    confidence = models.FloatField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "risks"
        ordering = ["-created_at"]
        verbose_name = "Risk"
        verbose_name_plural = "Risks"

    def __str__(self):
        return self.description[:80]


class Question(StatusMixin):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    meeting = models.ForeignKey(
        "meetings.Meeting", on_delete=models.CASCADE, related_name="questions"
    )
    transcript_segment = models.ForeignKey(
        "meetings.TranscriptSegment", on_delete=models.SET_NULL, null=True, blank=True
    )
    content = models.TextField()
    confidence = models.FloatField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "questions"
        ordering = ["-created_at"]
        verbose_name = "Question"
        verbose_name_plural = "Questions"

    def __str__(self):
        return self.content[:80]


class FollowUp(StatusMixin):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    meeting = models.ForeignKey(
        "meetings.Meeting", on_delete=models.CASCADE, related_name="follow_ups"
    )
    transcript_segment = models.ForeignKey(
        "meetings.TranscriptSegment", on_delete=models.SET_NULL, null=True, blank=True
    )
    content = models.TextField()
    confidence = models.FloatField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "follow_ups"
        ordering = ["-created_at"]
        verbose_name = "Follow-Up"
        verbose_name_plural = "Follow-Ups"

    def __str__(self):
        return self.content[:80]


class AIInsight(models.Model):
    class InsightType(models.TextChoices):
        SUMMARY = "summary", "Summary"
        DECISION = "decision", "Decision"
        RISK = "risk", "Risk"
        QUESTION = "question", "Question"
        TASK = "task", "Task"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    meeting = models.ForeignKey(
        "meetings.Meeting", on_delete=models.CASCADE, related_name="ai_insights"
    )
    type = models.CharField(max_length=20, choices=InsightType.choices)
    content = models.TextField()
    confidence_score = models.FloatField()
    transcript_segment = models.ForeignKey(
        "meetings.TranscriptSegment", on_delete=models.SET_NULL, null=True, blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "ai_insights"
        ordering = ["-created_at"]
        verbose_name = "AI Insight"
        verbose_name_plural = "AI Insights"

    def __str__(self):
        return f"{self.get_type_display()}: {self.content[:80]}"
