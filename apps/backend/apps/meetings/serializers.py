from rest_framework import serializers

from .models import Meeting


class MeetingSerializer(serializers.ModelSerializer):
    owner_name = serializers.SerializerMethodField()

    class Meta:
        model = Meeting
        fields = (
            "id",
            "title",
            "description",
            "meeting_type",
            "status",
            "created_by",
            "owner_name",
            "scheduled_start",
            "scheduled_end",
            "actual_start",
            "actual_end",
            "timezone",
            "created_at",
            "updated_at",
            "original_filename",
            "storage_path",
            "mime_type",
            "file_size",
            "duration_seconds",
            "upload_status",
            "processing_status",
            "uploaded_at",
            "processing_started_at",
            "processing_completed_at",
            "processing_error",
            "last_processing_stage",
        )
        read_only_fields = (
            "id", "created_by", "created_at", "updated_at",
            "original_filename", "storage_path", "mime_type",
            "file_size", "duration_seconds", "upload_status",
            "processing_status", "uploaded_at",
            "processing_started_at", "processing_completed_at",
            "processing_error", "last_processing_stage",
        )

    def get_owner_name(self, obj):
        return obj.created_by.get_full_name()

    def validate_title(self, value):
        if len(value) < 3:
            raise serializers.ValidationError("Title must be at least 3 characters long.")
        return value

    def validate(self, attrs):
        meeting_type = attrs.get("meeting_type")
        scheduled_start = attrs.get("scheduled_start")
        scheduled_end = attrs.get("scheduled_end")

        if meeting_type == Meeting.MeetingType.SCHEDULED:
            if not scheduled_start:
                raise serializers.ValidationError(
                    {"scheduled_start": "Scheduled start is required for scheduled meetings."}
                )
            if not scheduled_end:
                raise serializers.ValidationError(
                    {"scheduled_end": "Scheduled end is required for scheduled meetings."}
                )

        return attrs
