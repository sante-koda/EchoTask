from django.contrib import admin

from .models import Task, TaskActivity


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "meeting",
        "assigned_user",
        "status",
        "confidence_score",
        "deadline",
        "created_at",
        "updated_at",
    )
    list_filter = ("status",)
    search_fields = ("title", "description", "meeting__title", "assigned_user__email")
    ordering = ("-created_at",)


@admin.register(TaskActivity)
class TaskActivityAdmin(admin.ModelAdmin):
    list_display = ("task", "action", "performed_by", "created_at")
    list_filter = ("action",)
    search_fields = ("task__title", "action", "performed_by__email")
    ordering = ("-created_at",)
