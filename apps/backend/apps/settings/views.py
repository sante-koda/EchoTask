from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import (
    AIPreferenceSerializer,
    MeetingPreferenceSerializer,
    NotificationPreferenceSerializer,
    ProfileSerializer,
    UserPreferenceSerializer,
)
from .services import (
    get_or_create_preferences,
    update_ai_preferences,
    update_meeting_preferences,
    update_notification_preferences,
    update_profile,
    update_user_preferences,
)


class SettingsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user_pref, notif_pref, meeting_pref, ai_pref = get_or_create_preferences(request.user)
        return Response(
            {
                "success": True,
                "data": {
                    "profile": ProfileSerializer(request.user).data,
                    "appearance": UserPreferenceSerializer(user_pref).data,
                    "notifications": NotificationPreferenceSerializer(notif_pref).data,
                    "meeting_preferences": MeetingPreferenceSerializer(meeting_pref).data,
                    "ai_preferences": AIPreferenceSerializer(ai_pref).data,
                },
                "error": None,
            }
        )

    def patch(self, request):
        data = request.data
        profile = update_profile(request.user, data.get("profile", {}))
        user_pref, notif_pref, meeting_pref, ai_pref = get_or_create_preferences(request.user)

        if "appearance" in data:
            user_pref = update_user_preferences(request.user, data["appearance"])

        return Response(
            {
                "success": True,
                "data": {
                    "profile": ProfileSerializer(profile).data,
                    "appearance": UserPreferenceSerializer(user_pref).data,
                    "notifications": NotificationPreferenceSerializer(notif_pref).data,
                    "meeting_preferences": MeetingPreferenceSerializer(meeting_pref).data,
                    "ai_preferences": AIPreferenceSerializer(ai_pref).data,
                },
                "error": None,
            }
        )


class NotificationSettingsView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        pref = update_notification_preferences(request.user, request.data)
        return Response(
            {
                "success": True,
                "data": NotificationPreferenceSerializer(pref).data,
                "error": None,
            }
        )


class AISettingsView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        pref = update_ai_preferences(request.user, request.data)
        return Response(
            {
                "success": True,
                "data": AIPreferenceSerializer(pref).data,
                "error": None,
            }
        )


class MeetingSettingsView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        pref = update_meeting_preferences(request.user, request.data)
        return Response(
            {
                "success": True,
                "data": MeetingPreferenceSerializer(pref).data,
                "error": None,
            }
        )
