from django.contrib import admin

from .models import AIPreference, MeetingPreference, NotificationPreference, UserPreference


@admin.register(UserPreference)
class UserPreferenceAdmin(admin.ModelAdmin):
    list_display = ["user", "theme", "language", "timezone", "interface_density", "animation_enabled"]
    list_filter = ["theme", "interface_density", "animation_enabled"]
    search_fields = ["user__email", "user__first_name", "user__last_name"]


@admin.register(NotificationPreference)
class NotificationPreferenceAdmin(admin.ModelAdmin):
    list_display = ["user", "email_meeting_completed", "email_task_assigned", "email_deadline_reminder", "email_ai_failure", "in_app_updates"]
    list_filter = ["email_meeting_completed", "email_task_assigned", "email_deadline_reminder", "email_ai_failure", "in_app_updates"]
    search_fields = ["user__email"]


@admin.register(MeetingPreference)
class MeetingPreferenceAdmin(admin.ModelAdmin):
    list_display = ["user", "auto_process_meetings", "auto_generate_summary", "auto_extract_tasks", "default_language"]
    list_filter = ["auto_process_meetings", "auto_generate_summary", "auto_extract_tasks"]
    search_fields = ["user__email"]


@admin.register(AIPreference)
class AIPreferenceAdmin(admin.ModelAdmin):
    list_display = ["user", "summary_style", "processing_mode", "task_confidence_threshold", "require_task_confirmation"]
    list_filter = ["summary_style", "processing_mode", "require_task_confirmation"]
    search_fields = ["user__email"]
