from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from django.utils import timezone

from .services import build_idempotency_key
from .tasks import send_notification


@receiver(pre_save, sender="tasks.Task")
def capture_old_assignment(sender, instance, **kwargs):
    if instance.pk:
        try:
            from apps.tasks.models import Task

            old = Task.objects.get(pk=instance.pk)
            instance._old_assigned_user_id = old.assigned_user_id
        except Exception:
            instance._old_assigned_user_id = None
    else:
        instance._old_assigned_user_id = None


@receiver(pre_save, sender="meetings.Meeting")
def capture_old_processing_status(sender, instance, **kwargs):
    if instance.pk:
        try:
            from apps.meetings.models import Meeting

            old = Meeting.objects.get(pk=instance.pk)
            instance._old_processing_status = old.processing_status
        except Exception:
            instance._old_processing_status = None
    else:
        instance._old_processing_status = None


@receiver(post_save, sender="tasks.Task")
def notify_task_assignment(sender, instance, created, **kwargs):
    old_id = getattr(instance, "_old_assigned_user_id", None)
    new_id = instance.assigned_user_id

    if old_id == new_id:
        return

    if not new_id:
        return

    from django.contrib.auth import get_user_model

    user_model = get_user_model()

    try:
        user = user_model.objects.get(id=new_id)
    except user_model.DoesNotExist:
        return

    now = timezone.now()

    title = "New Task Assigned"
    message = f'You have been assigned: "{instance.title}"'
    notification_type = "task_assigned"

    key = build_idempotency_key(
        notification_type=notification_type,
        recipient_id=str(user.id),
        related_task_id=str(instance.id),
        related_meeting_id=str(instance.meeting_id),
        created_at=now.isoformat(),
    )

    send_notification.delay(
        notification_type=notification_type,
        title=title,
        message=message,
        recipient_id=str(user.id),
        idempotency_key=key,
        related_task_id=str(instance.id),
        related_meeting_id=str(instance.meeting_id),
    )
