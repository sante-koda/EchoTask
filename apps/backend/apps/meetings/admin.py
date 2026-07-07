from django.contrib import admin

from .models import Meeting


@admin.register(Meeting)
class MeetingAdmin(admin.ModelAdmin):
    list_display = ("title", "meeting_type", "status", "upload_status", "processing_status", "created_by", "created_at")
    list_filter = ("meeting_type", "status", "upload_status", "processing_status")
    search_fields = ("title", "description")
    ordering = ("-created_at",)
