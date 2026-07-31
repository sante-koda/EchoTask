from django.contrib import admin

from .models import Meeting, Transcript, TranscriptSegment


@admin.register(Meeting)
class MeetingAdmin(admin.ModelAdmin):
    list_display = (
        "title", "meeting_type", "status", "upload_status",
        "processing_status", "assemblyai_transcript_id", "created_by", "created_at",
    )
    list_filter = ("meeting_type", "status", "upload_status", "processing_status")
    search_fields = ("title", "description")
    ordering = ("-created_at",)


@admin.register(Transcript)
class TranscriptAdmin(admin.ModelAdmin):
    list_display = (
        "id", "meeting", "status", "language", "whisper_model",
        "duration_seconds", "average_confidence", "created_at",
    )
    list_filter = ("status", "language", "whisper_model")
    search_fields = ("meeting__title",)
    ordering = ("-created_at",)


@admin.register(TranscriptSegment)
class TranscriptSegmentAdmin(admin.ModelAdmin):
    list_display = (
        "id", "transcript", "segment_index", "start_time",
        "end_time", "speaker_label", "confidence",
    )
    list_filter = ("speaker_label",)
    ordering = ("transcript", "segment_index")
