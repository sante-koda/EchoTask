from rest_framework import serializers

from .models import AIInsight, Decision, ExtractedTask, FollowUp, MeetingInsight, Question, Risk


class MeetingInsightSerializer(serializers.ModelSerializer):
    class Meta:
        model = MeetingInsight
        fields = (
            "id",
            "meeting",
            "summary",
            "processing_status",
            "model_used",
            "prompt_version",
            "processing_started_at",
            "processing_completed_at",
            "processing_duration",
            "error_message",
            "retry_count",
            "failure_timestamp",
            "created_at",
        )
        read_only_fields = fields


class ExtractedTaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExtractedTask
        fields = (
            "id",
            "meeting",
            "transcript_segment",
            "title",
            "description",
            "owner",
            "assignee_email",
            "deadline",
            "confidence",
            "status",
            "email_status",
            "created_at",
        )
        read_only_fields = ("id", "meeting", "transcript_segment", "confidence", "created_at", "email_status")


class ExtractedTaskUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExtractedTask
        fields = ("title", "description", "owner", "assignee_email", "deadline", "status")


class SharedSegmentFields:
    def get_segment_start_time(self, obj):
        if obj.transcript_segment:
            return obj.transcript_segment.start_time
        return None

    def get_segment_text(self, obj):
        if obj.transcript_segment:
            return obj.transcript_segment.text[:120]
        return None


class DecisionSerializer(SharedSegmentFields, serializers.ModelSerializer):
    segment_start_time = serializers.SerializerMethodField()
    segment_text = serializers.SerializerMethodField()

    class Meta:
        model = Decision
        fields = (
            "id",
            "meeting",
            "transcript_segment",
            "segment_start_time",
            "segment_text",
            "content",
            "confidence",
            "status",
            "created_at",
        )
        read_only_fields = ("id", "meeting", "transcript_segment", "confidence", "created_at", "segment_start_time", "segment_text")


class DecisionUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Decision
        fields = ("content", "status")


class RiskSerializer(SharedSegmentFields, serializers.ModelSerializer):
    segment_start_time = serializers.SerializerMethodField()
    segment_text = serializers.SerializerMethodField()

    class Meta:
        model = Risk
        fields = (
            "id",
            "meeting",
            "transcript_segment",
            "segment_start_time",
            "segment_text",
            "description",
            "confidence",
            "status",
            "created_at",
        )
        read_only_fields = ("id", "meeting", "transcript_segment", "confidence", "created_at", "segment_start_time", "segment_text")


class RiskUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Risk
        fields = ("description", "status")


class QuestionSerializer(SharedSegmentFields, serializers.ModelSerializer):
    segment_start_time = serializers.SerializerMethodField()
    segment_text = serializers.SerializerMethodField()

    class Meta:
        model = Question
        fields = (
            "id",
            "meeting",
            "transcript_segment",
            "segment_start_time",
            "segment_text",
            "content",
            "confidence",
            "status",
            "created_at",
        )
        read_only_fields = ("id", "meeting", "transcript_segment", "confidence", "created_at", "segment_start_time", "segment_text")


class QuestionUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = ("content", "status")


class FollowUpSerializer(SharedSegmentFields, serializers.ModelSerializer):
    segment_start_time = serializers.SerializerMethodField()
    segment_text = serializers.SerializerMethodField()

    class Meta:
        model = FollowUp
        fields = (
            "id",
            "meeting",
            "transcript_segment",
            "segment_start_time",
            "segment_text",
            "content",
            "confidence",
            "status",
            "created_at",
        )
        read_only_fields = ("id", "meeting", "transcript_segment", "confidence", "created_at", "segment_start_time", "segment_text")


class FollowUpUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = FollowUp
        fields = ("content", "status")

class AIInsightSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIInsight
        fields = (
            "id",
            "meeting",
            "type",
            "content",
            "confidence_score",
            "transcript_segment",
            "created_at",
            "updated_at",
        )
        read_only_fields = fields
