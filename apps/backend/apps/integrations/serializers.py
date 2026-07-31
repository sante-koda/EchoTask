from rest_framework import serializers

from .models import ConnectedAccount, ExternalMeeting


class IntegrationSerializer(serializers.Serializer):
    provider = serializers.CharField()
    connected = serializers.BooleanField()


class ConnectedAccountSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConnectedAccount
        fields = ["id", "provider", "status", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class ExternalMeetingSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExternalMeeting
        fields = [
            "id", "provider", "external_id", "title", "description",
            "meeting_url", "platform", "import_status",
            "start_time", "end_time", "created_at",
        ]
        read_only_fields = ["id", "created_at"]
