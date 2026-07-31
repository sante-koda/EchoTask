from rest_framework.permissions import BasePermission, SAFE_METHODS


class CanViewMeeting(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.user.is_staff or request.user.role == "admin":
            return True
        created_by = getattr(obj, "created_by", None)
        if created_by and created_by == request.user:
            return True
        participants = getattr(obj, "participants", None)
        if participants is not None and request.user in participants.all():
            return True
        return False


class CanEditMeeting(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.user.is_staff or request.user.role == "admin":
            return True
        created_by = getattr(obj, "created_by", None)
        return bool(created_by and created_by == request.user)


class CanDeleteMeeting(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.user.is_staff or request.user.role == "admin":
            return True
        created_by = getattr(obj, "created_by", None)
        return bool(created_by and created_by == request.user)
