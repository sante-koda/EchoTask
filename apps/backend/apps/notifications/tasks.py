import logging
from datetime import timedelta

from celery import shared_task
from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction
from django.template.loader import render_to_string
from django.utils import timezone

from .models import NotificationDelivery
from .services import build_idempotency_key, create_notification

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3)
def send_notification(
    self,
    notification_type,
    title,
    message,
    recipient_id,
    idempotency_key,
    related_task_id=None,
    related_meeting_id=None,
):
    from django.contrib.auth import get_user_model

    user_model = get_user_model()

    existing = NotificationDelivery.objects.filter(
        idempotency_key=idempotency_key
    ).first()
    if existing and existing.status == NotificationDelivery.Status.DELIVERED:
        logger.info(
            f"Notification {idempotency_key} already delivered, skipping"
        )
        return {"status": "skipped", "reason": "already_delivered"}

    if existing and existing.status == NotificationDelivery.Status.EMAIL_PENDING:
        notification = existing.notification
    else:
        try:
            user = user_model.objects.get(id=recipient_id)
        except user_model.DoesNotExist:
            logger.error(f"Recipient {recipient_id} not found")
            return {"status": "failed", "error": "recipient_not_found"}

        from apps.meetings.models import Meeting
        from apps.tasks.models import Task

        related_task = None
        if related_task_id:
            try:
                related_task = Task.objects.get(id=related_task_id)
            except Task.DoesNotExist:
                pass

        related_meeting = None
        if related_meeting_id:
            try:
                related_meeting = Meeting.objects.get(id=related_meeting_id)
            except Meeting.DoesNotExist:
                pass

        with transaction.atomic():
            notification = create_notification(
                user=user,
                title=title,
                message=message,
                notification_type=notification_type,
                related_task=related_task,
                related_meeting=related_meeting,
            )
            NotificationDelivery.objects.create(
                idempotency_key=idempotency_key,
                notification=notification,
                status=NotificationDelivery.Status.EMAIL_PENDING,
            )

    email_sent = False
    template_map = {
        "task_assigned": "emails/task_assigned.html",
        "deadline_reminder": "emails/deadline_reminder.html",
        "meeting_processed": "emails/meeting_processed.html",
    }

    template_name = template_map.get(notification_type)
    if template_name and settings.EMAIL_HOST:
        try:
            html_message = render_to_string(
                template_name,
                {
                    "title": notification.title,
                    "message": notification.message,
                    "notification_type": notification.notification_type,
                    "related_task_id": related_task_id,
                    "related_meeting_id": related_meeting_id,
                },
            )
            send_mail(
                subject=notification.title,
                message=notification.message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[notification.recipient.email],
                html_message=html_message,
                fail_silently=False,
            )
            email_sent = True
        except Exception as exc:
            logger.warning(
                f"Email failed for notification {idempotency_key}: {exc}"
            )

    with transaction.atomic():
        delivery = NotificationDelivery.objects.select_for_update().get(
            idempotency_key=idempotency_key
        )
        delivery.status = NotificationDelivery.Status.DELIVERED if email_sent else NotificationDelivery.Status.EMAIL_PENDING
        delivery.save(update_fields=["status"])

    return {
        "status": "delivered",
        "notification_id": str(notification.id),
        "email_sent": email_sent,
    }


@shared_task
def check_deadline_reminders():
    from apps.tasks.models import Task

    now = timezone.now()
    upcoming = now + timedelta(hours=24)

    tasks_due = Task.objects.filter(
        deadline__gte=now,
        deadline__lte=upcoming,
    ).exclude(status=Task.Status.DONE).select_related("assigned_user")

    for task in tasks_due:
        if not task.assigned_user:
            continue

        user = task.assigned_user
        title = "Task Deadline Reminder"
        message = f'Task "{task.title}" is due tomorrow.'
        notification_type = "deadline_reminder"
        key = build_idempotency_key(
            notification_type=notification_type,
            recipient_id=str(user.id),
            related_task_id=str(task.id),
            related_meeting_id=str(task.meeting_id),
            created_at=now.isoformat(),
        )

        send_notification.delay(
            notification_type=notification_type,
            title=title,
            message=message,
            recipient_id=str(user.id),
            idempotency_key=key,
            related_task_id=str(task.id),
            related_meeting_id=str(task.meeting_id),
        )


@shared_task
def check_overdue_tasks():
    from apps.tasks.models import Task

    now = timezone.now()

    overdue_tasks = Task.objects.filter(
        deadline__lt=now,
    ).exclude(status=Task.Status.DONE).select_related("assigned_user")

    for task in overdue_tasks:
        if not task.assigned_user:
            continue

        user = task.assigned_user
        title = "Task Overdue"
        message = f'Task "{task.title}" has passed its deadline.'
        notification_type = "overdue"
        key = build_idempotency_key(
            notification_type=notification_type,
            recipient_id=str(user.id),
            related_task_id=str(task.id),
            related_meeting_id=str(task.meeting_id),
            created_at=now.isoformat(),
        )

        send_notification.delay(
            notification_type=notification_type,
            title=title,
            message=message,
            recipient_id=str(user.id),
            idempotency_key=key,
            related_task_id=str(task.id),
            related_meeting_id=str(task.meeting_id),
        )
