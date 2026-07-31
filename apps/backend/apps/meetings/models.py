import uuid

from django.conf import settings
from django.db import models


class Meeting(models.Model):
    class MeetingType(models.TextChoices):
        INSTANT = "instant", "Instant"
        SCHEDULED = "scheduled", "Scheduled"
        IMPORTED = "imported", "Imported"

    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        SCHEDULED = "scheduled", "Scheduled"
        RECORDING = "recording", "Recording"
        PROCESSING = "processing", "Processing"
        COMPLETED = "completed", "Completed"
        ARCHIVED = "archived", "Archived"

    class UploadStatus(models.TextChoices):
        NONE = "none", "None"
        PENDING = "pending", "Pending"
        UPLOADED = "uploaded", "Uploaded"
        FAILED = "failed", "Failed"

    class ProcessingStatus(models.TextChoices):
        NONE = "none", "None"
        UPLOADED = "uploaded", "Uploaded"
        QUEUED = "queued", "Queued"
        TRANSCRIBING = "transcribing", "Transcribing"
        TRANSCRIPTION_SUBMITTED = "transcription_submitted", "Transcription Submitted"
        TRANSCRIPTION_PROCESSING = "transcription_processing", "Transcription Processing"
        TRANSCRIBED = "transcribed", "Transcribed"
        AI_PENDING = "ai_pending", "AI Pending"
        ANALYZING = "analyzing", "Analyzing"
        VALIDATING = "validating", "Validating"
        INSIGHTS_READY = "insights_ready", "Insights Ready"
        COMPLETED = "completed", "Completed"
        FAILED = "failed", "Failed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    description = models.TextField(max_length=5000, blank=True, default="")
    meeting_type = models.CharField(
        max_length=20, choices=MeetingType.choices, default=MeetingType.INSTANT
    )
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.DRAFT
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="meetings"
    )
    scheduled_start = models.DateTimeField(null=True, blank=True)
    scheduled_end = models.DateTimeField(null=True, blank=True)
    actual_start = models.DateTimeField(null=True, blank=True)
    actual_end = models.DateTimeField(null=True, blank=True)
    timezone = models.CharField(max_length=50, default="UTC")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    original_filename = models.CharField(max_length=500, blank=True, default="")
    storage_path = models.CharField(max_length=1000, blank=True, default="")
    mime_type = models.CharField(max_length=100, blank=True, default="")
    file_size = models.BigIntegerField(null=True, blank=True)
    duration_seconds = models.IntegerField(null=True, blank=True)
    upload_status = models.CharField(
        max_length=20, choices=UploadStatus.choices, default=UploadStatus.NONE
    )
    processing_status = models.CharField(
        max_length=30, choices=ProcessingStatus.choices, default=ProcessingStatus.NONE
    )
    uploaded_at = models.DateTimeField(null=True, blank=True)
    processing_started_at = models.DateTimeField(null=True, blank=True)
    processing_completed_at = models.DateTimeField(null=True, blank=True)
    processing_error = models.TextField(blank=True, default="")
    last_processing_stage = models.CharField(max_length=30, blank=True, default="")
    assemblyai_transcript_id = models.CharField(max_length=255, blank=True, default="")
    participants = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        blank=True,
        related_name="participated_meetings",
    )

    class Meta:
        db_table = "meetings"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["processing_status"]),
            models.Index(fields=["upload_status"]),
            models.Index(fields=["created_by"]),
            models.Index(fields=["status"]),
            models.Index(fields=["created_at"]),
        ]

    def __str__(self):
        return self.title


class Transcript(models.Model):
    class Status(models.TextChoices):
        QUEUED = "queued", "Queued"
        TRANSCRIBING = "transcribing", "Transcribing"
        COMPLETED = "completed", "Completed"
        FAILED = "failed", "Failed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    meeting = models.ForeignKey(
        Meeting, on_delete=models.CASCADE, related_name="transcripts"
    )
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.QUEUED
    )
    language = models.CharField(max_length=10, blank=True, default="")
    detected_language_probability = models.FloatField(null=True, blank=True)
    whisper_model = models.CharField(max_length=50, blank=True, default="")
    transcription_version = models.IntegerField(default=1)
    duration_seconds = models.FloatField(null=True, blank=True)
    processing_started_at = models.DateTimeField(null=True, blank=True)
    processing_completed_at = models.DateTimeField(null=True, blank=True)
    processing_duration_seconds = models.FloatField(null=True, blank=True)
    average_confidence = models.FloatField(null=True, blank=True)
    raw_whisper_output_path = models.CharField(max_length=1000, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "transcripts"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["meeting"]),
        ]

    def __str__(self):
        return f"Transcript for {self.meeting_id}"


class TranscriptSegment(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    transcript = models.ForeignKey(
        Transcript, on_delete=models.CASCADE, related_name="segments"
    )
    segment_index = models.IntegerField()
    start_time = models.FloatField()
    end_time = models.FloatField()
    text = models.TextField()
    speaker_label = models.CharField(max_length=100, default="Speaker Unknown")
    confidence = models.FloatField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "transcript_segments"
        ordering = ["segment_index"]
        indexes = [
            models.Index(fields=["transcript"]),
        ]

    def __str__(self):
        return f"Segment {self.segment_index} for {self.transcript_id}"
