import hashlib

from django.contrib.auth import get_user_model

from apps.meetings.models import Meeting
from apps.tasks.models import Task

from .models import Notification

User = get_user_model()


def build_idempotency_key(
    notification_type: str,
    recipient_id: str,
    related_task_id: str | None,
    related_meeting_id: str | None,
    created_at: str,
) -> str:
    parts = [notification_type, recipient_id, related_task_id or "",
             related_meeting_id or "", created_at]
    raw = "|".join(parts)
    return hashlib.sha256(raw.encode()).hexdigest()


def create_notification(
    user,
    title: str,
    message: str,
    notification_type: str,
    related_task: Task | None = None,
    related_meeting: Meeting | None = None,
) -> Notification:
    return Notification.objects.create(
        recipient=user,
        title=title,
        message=message,
        notification_type=notification_type,
        related_task=related_task,
        related_meeting=related_meeting,
    )
