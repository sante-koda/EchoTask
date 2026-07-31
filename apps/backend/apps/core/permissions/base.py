from rest_framework.permissions import BasePermission


class IsAdminOrOwner(BasePermission):
    def has_object_permission(self, request, view, obj):
        owner = getattr(obj, "created_by", None) or getattr(obj, "owner", None)
        return (
            request.user.is_staff
            or request.user.role == "admin"
            or owner == request.user
            or request.user in getattr(obj, "participants", []).all()
        )
