from django.contrib import admin

from .models import Notification, NotificationDelivery


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "recipient",
        "notification_type",
        "is_read",
        "created_at",
    )
    list_filter = ("notification_type", "is_read")
    search_fields = ("title", "message", "recipient__email")
    ordering = ("-created_at",)


@admin.register(NotificationDelivery)
class NotificationDeliveryAdmin(admin.ModelAdmin):
    list_display = ("idempotency_key", "status", "created_at", "updated_at")
    list_filter = ("status",)
    search_fields = ("idempotency_key",)
    ordering = ("-created_at",)
