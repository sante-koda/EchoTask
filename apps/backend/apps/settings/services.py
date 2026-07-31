from django.contrib.auth import get_user_model
from django.db import transaction

from .models import AIPreference, MeetingPreference, NotificationPreference, UserPreference

User = get_user_model()


def get_or_create_preferences(user):
    user_pref, _ = UserPreference.objects.get_or_create(user=user)
    notif_pref, _ = NotificationPreference.objects.get_or_create(user=user)
    meeting_pref, _ = MeetingPreference.objects.get_or_create(user=user)
    ai_pref, _ = AIPreference.objects.get_or_create(user=user)
    return user_pref, notif_pref, meeting_pref, ai_pref


def update_profile(user, data):
    for field in ["first_name", "last_name"]:
        if field in data:
            setattr(user, field, data[field])
    user.save(update_fields=["first_name", "last_name"])
    return user


def update_user_preferences(user, data):
    pref, _ = UserPreference.objects.get_or_create(user=user)
    for field in ["theme", "language", "timezone", "interface_density", "animation_enabled"]:
        if field in data:
            setattr(pref, field, data[field])
    pref.save(update_fields=[f for f in data if f in ["theme", "language", "timezone", "interface_density", "animation_enabled"]])
    return pref


def update_notification_preferences(user, data):
    pref, _ = NotificationPreference.objects.get_or_create(user=user)
    fields = [
        "email_meeting_completed", "email_task_assigned", "email_deadline_reminder",
        "email_ai_failure", "email_weekly_summary", "in_app_updates",
    ]
    for field in fields:
        if field in data:
            setattr(pref, field, data[field])
    pref.save(update_fields=[f for f in data if f in fields])
    return pref


def update_meeting_preferences(user, data):
    pref, _ = MeetingPreference.objects.get_or_create(user=user)
    fields = [
        "auto_process_meetings", "auto_generate_summary", "auto_extract_tasks",
        "detect_decisions", "detect_risks", "default_language",
    ]
    for field in fields:
        if field in data:
            setattr(pref, field, data[field])
    pref.save(update_fields=[f for f in data if f in fields])
    return pref


def update_ai_preferences(user, data):
    pref, _ = AIPreference.objects.get_or_create(user=user)
    fields = [
        "summary_style", "processing_mode", "task_confidence_threshold",
        "require_task_confirmation",
    ]
    for field in fields:
        if field in data:
            setattr(pref, field, data[field])
    pref.save(update_fields=[f for f in data if f in fields])
    return pref
