from rest_framework.permissions import BasePermission


class IsMeetingOwnerOrAdmin(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.user.role == "admin":
            if view.action in ("update", "partial_update", "destroy"):
                return obj.created_by == request.user
            return True
        return obj.created_by == request.user
