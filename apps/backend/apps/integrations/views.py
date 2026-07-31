from django.conf import settings
from django.shortcuts import redirect
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.users.models import User
from workers.tasks.calendar_sync import sync_google_calendar

from .models import ConnectedAccount, ExternalMeeting
from .serializers import (
    ConnectedAccountSerializer,
    ExternalMeetingSerializer,
    IntegrationSerializer,
)
from .services.google.oauth import (
    exchange_code_for_tokens,
    generate_oauth_url,
    get_oauth_user_id,
    validate_state,
)
from .services.google.token import (
    get_tokens,
    is_connected,
    revoke_tokens,
    store_tokens,
)

FRONTEND_URL = getattr(settings, "FRONTEND_URL", "http://localhost:3000")
INTEGRATIONS_URL = f"{FRONTEND_URL}/app/settings/integrations"


class GoogleConnectView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        url = generate_oauth_url(request)
        return Response({"success": True, "data": {"auth_url": url}, "error": None})


class GoogleCallbackView(APIView):
    permission_classes = []

    def get(self, request):
        code = request.query_params.get("code")
        state = request.query_params.get("state")
        error_param = request.query_params.get("error")

        if error_param:
            return redirect(f"{INTEGRATIONS_URL}?error=google_denied")

        if not code or not state:
            return redirect(f"{INTEGRATIONS_URL}?error=missing_params")

        if not validate_state(request, state):
            return redirect(f"{INTEGRATIONS_URL}?error=invalid_state")

        user_id = get_oauth_user_id(request)
        if not user_id:
            return redirect(f"{INTEGRATIONS_URL}?error=session_expired")

        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return redirect(f"{INTEGRATIONS_URL}?error=user_not_found")

        try:
            tokens = exchange_code_for_tokens(code)
        except Exception:
            return redirect(f"{INTEGRATIONS_URL}?error=token_exchange_failed")

        store_tokens(
            user=user,
            provider=ConnectedAccount.Provider.GOOGLE,
            access_token=tokens["access_token"],
            refresh_token=tokens.get("refresh_token", ""),
            expires_in=tokens.get("expires_in"),
        )

        return redirect(f"{INTEGRATIONS_URL}?success=true")


class IntegrationListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        google_connected = is_connected(
            request.user,
            ConnectedAccount.Provider.GOOGLE,
        )
        integrations = [
            {"provider": "google", "connected": google_connected},
        ]
        return Response(
            {
                "success": True,
                "data": IntegrationSerializer(integrations, many=True).data,
                "error": None,
            }
        )


class GoogleDisconnectView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        account = get_tokens(request.user, ConnectedAccount.Provider.GOOGLE)
        if not account:
            return Response(
                {
                    "success": False,
                    "data": None,
                    "error": "Google account is not connected.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        revoke_tokens(request.user, ConnectedAccount.Provider.GOOGLE)
        return Response(
            {
                "success": True,
                "data": {"provider": "google", "connected": False},
                "error": None,
            }
        )


class CalendarSyncView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        sync_google_calendar.delay(str(request.user.id))
        return Response(
            {"success": True, "data": {"status": "sync_started"}, "error": None}
        )


class CalendarEventListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        events = ExternalMeeting.objects.filter(
            user=request.user,
            provider=ExternalMeeting.Provider.GOOGLE,
            start_time__gte=timezone.now(),
        )[:20]
        return Response(
            {
                "success": True,
                "data": ExternalMeetingSerializer(events, many=True).data,
                "error": None,
            }
        )


class GoogleMeetListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        meetings = ExternalMeeting.objects.filter(
            user=request.user,
            provider=ExternalMeeting.Provider.GOOGLE,
            platform=ExternalMeeting.Platform.GOOGLE_MEET,
            import_status=ExternalMeeting.ImportStatus.NONE,
        )[:20]
        return Response(
            {
                "success": True,
                "data": ExternalMeetingSerializer(meetings, many=True).data,
                "error": None,
            }
        )


class GoogleMeetImportView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            external = ExternalMeeting.objects.get(
                id=pk,
                user=request.user,
                provider=ExternalMeeting.Provider.GOOGLE,
            )
        except ExternalMeeting.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "data": None,
                    "error": "External meeting not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        if external.import_status == ExternalMeeting.ImportStatus.IMPORTED:
            return Response(
                {
                    "success": False,
                    "data": None,
                    "error": "Meeting already imported.",
                },
                status=status.HTTP_409_CONFLICT,
            )

        from .services.google.meet import import_meeting

        meeting = import_meeting(external, request.user)
        return Response(
            {
                "success": True,
                "data": {"status": "imported", "meeting_id": str(meeting.id)},
                "error": None,
            },
            status=status.HTTP_201_CREATED,
        )
