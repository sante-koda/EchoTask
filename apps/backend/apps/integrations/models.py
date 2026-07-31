import uuid

from django.conf import settings
from django.db import models


class ConnectedAccount(models.Model):
    class Provider(models.TextChoices):
        GOOGLE = "google", "Google"

    class Status(models.TextChoices):
        ACTIVE = "active", "Active"
        DISCONNECTED = "disconnected", "Disconnected"
        EXPIRED = "expired", "Expired"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="connected_accounts",
    )
    provider = models.CharField(
        max_length=20, choices=Provider.choices, default=Provider.GOOGLE
    )
    access_token = models.TextField()
    refresh_token = models.TextField(blank=True, default="")
    expires_at = models.DateTimeField(null=True, blank=True)
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.ACTIVE
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        app_label = "integrations"
        db_table = "connected_accounts"
        ordering = ["-created_at"]
        unique_together = ["user", "provider"]
        verbose_name = "Connected Account"
        verbose_name_plural = "Connected Accounts"

    def __str__(self):
        return f"{self.user_id} - {self.provider}"


class ExternalMeeting(models.Model):
    class Provider(models.TextChoices):
        GOOGLE = "google", "Google"

    class Platform(models.TextChoices):
        GOOGLE_MEET = "google_meet", "Google Meet"

    class ImportStatus(models.TextChoices):
        NONE = "none", "None"
        IMPORTED = "imported", "Imported"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="external_meetings",
    )
    provider = models.CharField(
        max_length=20, choices=Provider.choices, default=Provider.GOOGLE
    )
    external_id = models.CharField(max_length=255)
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, default="")
    meeting_url = models.URLField(blank=True, default="")
    platform = models.CharField(
        max_length=20, choices=Platform.choices, blank=True, default=""
    )
    import_status = models.CharField(
        max_length=20, choices=ImportStatus.choices, default=ImportStatus.NONE
    )
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        app_label = "integrations"
        db_table = "external_meetings"
        ordering = ["start_time"]
        unique_together = ["user", "provider", "external_id"]
        verbose_name = "External Meeting"
        verbose_name_plural = "External Meetings"

    def __str__(self):
        return f"{self.title} ({self.provider})"
