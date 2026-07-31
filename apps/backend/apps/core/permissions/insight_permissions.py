from rest_framework.permissions import BasePermission


class CanAccessInsight(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.user.is_staff or request.user.role == "admin":
            return True
        meeting = getattr(obj, "meeting", None)
        if not meeting:
            return False
        if meeting.created_by == request.user:
            return True
        participants = getattr(meeting, "participants", None)
        if participants is not None and request.user in participants.all():
            return True
        return False
