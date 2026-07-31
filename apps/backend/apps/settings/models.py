import uuid

from django.conf import settings
from django.db import models


class UserPreference(models.Model):
    class Theme(models.TextChoices):
        LIGHT = "light", "Light"
        DARK = "dark", "Dark"
        SYSTEM = "system", "System"

    class InterfaceDensity(models.TextChoices):
        COMFORTABLE = "comfortable", "Comfortable"
        COMPACT = "compact", "Compact"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="user_preference",
    )
    theme = models.CharField(
        max_length=10, choices=Theme.choices, default=Theme.SYSTEM
    )
    language = models.CharField(max_length=10, default="en")
    timezone = models.CharField(max_length=50, default="UTC")
    interface_density = models.CharField(
        max_length=15, choices=InterfaceDensity.choices, default=InterfaceDensity.COMFORTABLE
    )
    animation_enabled = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "user_preferences"
        ordering = ["-created_at"]
        verbose_name = "User Preference"
        verbose_name_plural = "User Preferences"

    def __str__(self):
        return f"{self.user_id} preferences"


class NotificationPreference(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notification_preference",
    )
    email_meeting_completed = models.BooleanField(default=True)
    email_task_assigned = models.BooleanField(default=True)
    email_deadline_reminder = models.BooleanField(default=True)
    email_ai_failure = models.BooleanField(default=True)
    email_weekly_summary = models.BooleanField(default=False)
    in_app_updates = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "notification_preferences"
        ordering = ["-created_at"]
        verbose_name = "Notification Preference"
        verbose_name_plural = "Notification Preferences"

    def __str__(self):
        return f"{self.user_id} notifications"


class MeetingPreference(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="meeting_preference",
    )
    auto_process_meetings = models.BooleanField(default=True)
    auto_generate_summary = models.BooleanField(default=True)
    auto_extract_tasks = models.BooleanField(default=True)
    detect_decisions = models.BooleanField(default=True)
    detect_risks = models.BooleanField(default=True)
    default_language = models.CharField(max_length=10, default="en")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "meeting_preferences"
        ordering = ["-created_at"]
        verbose_name = "Meeting Preference"
        verbose_name_plural = "Meeting Preferences"

    def __str__(self):
        return f"{self.user_id} meeting preferences"


class AIPreference(models.Model):
    class SummaryStyle(models.TextChoices):
        PROFESSIONAL = "professional", "Professional"
        DETAILED = "detailed", "Detailed"
        EXECUTIVE = "executive", "Executive"
        BULLET_POINTS = "bullet_points", "Bullet Points"

    class ProcessingMode(models.TextChoices):
        FAST = "fast", "Fast"
        BALANCED = "balanced", "Balanced"
        DETAILED = "detailed", "Detailed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="ai_preference",
    )
    summary_style = models.CharField(
        max_length=20, choices=SummaryStyle.choices, default=SummaryStyle.PROFESSIONAL
    )
    processing_mode = models.CharField(
        max_length=10, choices=ProcessingMode.choices, default=ProcessingMode.BALANCED
    )
    task_confidence_threshold = models.FloatField(default=0.7)
    require_task_confirmation = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "ai_preferences"
        ordering = ["-created_at"]
        verbose_name = "AI Preference"
        verbose_name_plural = "AI Preferences"

    def __str__(self):
        return f"{self.user_id} AI preferences"
