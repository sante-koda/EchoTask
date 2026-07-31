from django.conf import settings
from django.db import models


class Notification(models.Model):
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )
    notification_type = models.CharField(max_length=50)
    title = models.CharField(max_length=255)
    message = models.TextField()
    related_task = models.ForeignKey(
        "tasks.Task",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
    )
    related_meeting = models.ForeignKey(
        "meetings.Meeting",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
    )
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "notifications"
        ordering = ["-created_at"]
        verbose_name = "Notification"
        verbose_name_plural = "Notifications"

    def __str__(self):
        return f"{self.title} -> {self.recipient_id}"


class NotificationDelivery(models.Model):
    class Status(models.TextChoices):
        EMAIL_PENDING = "email_pending", "Email Pending"
        DELIVERED = "delivered", "Delivered"

    idempotency_key = models.CharField(max_length=255, unique=True)
    notification = models.OneToOneField(
        Notification,
        on_delete=models.CASCADE,
        related_name="delivery",
    )
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.EMAIL_PENDING
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "notification_deliveries"
        verbose_name = "Notification Delivery"
        verbose_name_plural = "Notification Deliveries"

    def __str__(self):
        return f"Delivery {self.idempotency_key} -> {self.status}"
