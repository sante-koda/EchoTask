import logging

from django.http import JsonResponse
from django.utils import timezone

logger = logging.getLogger(__name__)


def log_unauthorized(request, resource_type, resource_id=None, reason=None):
    if request.user and request.user.is_authenticated:
        logger.warning(
            "Unauthorized attempt: User %s requested %s %s. Reason: %s",
            request.user.id,
            resource_type,
            resource_id or "unknown",
            reason or "No permission",
        )
        user_id = request.user.id
    else:
        logger.warning(
            "Unauthorized attempt: Anonymous user requested %s %s. Reason: %s",
            resource_type,
            resource_id or "unknown",
            reason or "Not authenticated",
        )
        user_id = None

    from apps.core.models import AuditLog

    AuditLog.objects.create(
        user_id=user_id,
        action="unauthorized_access",
        resource_type=resource_type,
        resource_id=str(resource_id) if resource_id else "",
        ip_address=request.META.get("REMOTE_ADDR"),
    )
