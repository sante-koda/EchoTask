from rest_framework.permissions import BasePermission

from apps.meetings.models import Meeting


class CanViewTask(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.user.is_staff or request.user.role == "admin":
            return True
        meeting = obj if isinstance(obj, Meeting) else getattr(obj, "meeting", None)
        if hasattr(obj, "assigned_user") and obj.assigned_user == request.user:
            return True
        if meeting:
            if meeting.created_by == request.user:
                return True
            participants = getattr(meeting, "participants", None)
            if participants is not None and request.user in participants.all():
                return True
        return False


class CanUpdateTaskStatus(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.user.is_staff or request.user.role == "admin":
            return True
        return obj.assigned_user == request.user


class CanEditTaskAssignment(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.user.is_staff or request.user.role == "admin":
            return True
        meeting = getattr(obj, "meeting", None)
        if meeting and meeting.created_by == request.user:
            return True
        return False
