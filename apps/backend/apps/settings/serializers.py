from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import AIPreference, MeetingPreference, NotificationPreference, UserPreference

User = get_user_model()


class UserPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserPreference
        fields = [
            "theme",
            "language",
            "timezone",
            "interface_density",
            "animation_enabled",
        ]


class NotificationPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationPreference
        fields = [
            "email_meeting_completed",
            "email_task_assigned",
            "email_deadline_reminder",
            "email_ai_failure",
            "email_weekly_summary",
            "in_app_updates",
        ]


class MeetingPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = MeetingPreference
        fields = [
            "auto_process_meetings",
            "auto_generate_summary",
            "auto_extract_tasks",
            "detect_decisions",
            "detect_risks",
            "default_language",
        ]


class AIPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIPreference
        fields = [
            "summary_style",
            "processing_mode",
            "task_confidence_threshold",
            "require_task_confirmation",
        ]


class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "first_name",
            "last_name",
            "email",
            "role",
        ]
        read_only_fields = ["email", "role"]


class SettingsResponseSerializer(serializers.Serializer):
    profile = ProfileSerializer()
    appearance = UserPreferenceSerializer()
    notifications = NotificationPreferenceSerializer()
    meeting_preferences = MeetingPreferenceSerializer()
    ai_preferences = AIPreferenceSerializer()
