from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions.notification_permissions import CanAccessNotification

from .models import Notification
from .serializers import NotificationSerializer


class NotificationListView(APIView):
    permission_classes = [IsAuthenticated, CanAccessNotification]

    def get(self, request):
        notifications = Notification.objects.filter(
            recipient=request.user
        ).select_related("related_meeting", "related_task")
        serializer = NotificationSerializer(notifications, many=True)
        return Response(
            {"success": True, "data": {"results": serializer.data}, "error": None}
        )


class NotificationReadView(APIView):
    permission_classes = [IsAuthenticated, CanAccessNotification]

    def patch(self, request, notification_id):
        try:
            notification = Notification.objects.get(id=notification_id)
            self.check_object_permissions(request, notification)
        except Notification.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "data": None,
                    "error": {
                        "code": "not_found",
                        "message": "Notification not found.",
                    },
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        notification.is_read = True
        notification.save(update_fields=["is_read"])
        serializer = NotificationSerializer(notification)
        return Response(
            {"success": True, "data": serializer.data, "error": None}
        )


class NotificationReadAllView(APIView):
    permission_classes = [IsAuthenticated, CanAccessNotification]

    def patch(self, request):
        updated = Notification.objects.filter(
            recipient=request.user, is_read=False
        ).update(is_read=True)
        return Response(
            {
                "success": True,
                "data": {"updated": updated},
                "error": None,
            }
        )
