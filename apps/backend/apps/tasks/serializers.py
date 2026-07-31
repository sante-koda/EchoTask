from rest_framework import serializers

from .models import Task, TaskActivity


class TaskSerializer(serializers.ModelSerializer):
    assigned_user_name = serializers.SerializerMethodField()
    meeting_title = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = (
            "id",
            "meeting",
            "meeting_title",
            "transcript_segment",
            "title",
            "description",
            "assigned_user",
            "assigned_user_name",
            "deadline",
            "status",
            "confidence_score",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "meeting",
            "transcript_segment",
            "title",
            "description",
            "assigned_user",
            "deadline",
            "confidence_score",
            "created_at",
            "updated_at",
        )

    def get_assigned_user_name(self, obj):
        if obj.assigned_user:
            return obj.assigned_user.get_full_name() or obj.assigned_user.email
        return None

    def get_meeting_title(self, obj):
        return obj.meeting.title


class TaskStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = ("status",)

    def validate_status(self, value):
        if value not in dict(Task.Status.choices):
            raise serializers.ValidationError(f"Invalid status: {value}")
        return value


class TaskAssignmentSerializer(serializers.Serializer):
    assigned_to = serializers.UUIDField(required=True)


class TaskSourceSerializer(serializers.Serializer):
    transcript_segment_id = serializers.UUIDField()
    timestamp = serializers.FloatField()
    text = serializers.CharField()
    speaker_label = serializers.CharField()


class TaskActivitySerializer(serializers.ModelSerializer):
    performed_by_name = serializers.SerializerMethodField()

    class Meta:
        model = TaskActivity
        fields = (
            "id",
            "task",
            "action",
            "old_value",
            "new_value",
            "performed_by",
            "performed_by_name",
            "created_at",
        )
        read_only_fields = fields

    def get_performed_by_name(self, obj):
        return obj.performed_by.get_full_name() or obj.performed_by.email
