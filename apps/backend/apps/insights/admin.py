from django.contrib import admin

from .models import AIInsight, Decision, ExtractedTask, FollowUp, MeetingInsight, Question, Risk


@admin.register(MeetingInsight)
class MeetingInsightAdmin(admin.ModelAdmin):
    list_display = (
        "id", "meeting", "processing_status", "model_used",
        "prompt_version", "retry_count", "created_at",
    )
    list_filter = ("processing_status", "model_used", "prompt_version")
    search_fields = ("meeting__title", "summary")
    ordering = ("-created_at",)


@admin.register(ExtractedTask)
class ExtractedTaskAdmin(admin.ModelAdmin):
    list_display = ("id", "meeting", "title", "confidence", "status", "created_at")
    list_filter = ("status",)
    search_fields = ("title", "meeting__title")
    ordering = ("-created_at",)


@admin.register(Decision)
class DecisionAdmin(admin.ModelAdmin):
    list_display = ("id", "meeting", "confidence", "created_at")
    search_fields = ("content", "meeting__title")
    ordering = ("-created_at",)


@admin.register(Risk)
class RiskAdmin(admin.ModelAdmin):
    list_display = ("id", "meeting", "confidence", "created_at")
    search_fields = ("description", "meeting__title")
    ordering = ("-created_at",)


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ("id", "meeting", "confidence", "created_at")
    search_fields = ("content", "meeting__title")
    ordering = ("-created_at",)


@admin.register(FollowUp)
class FollowUpAdmin(admin.ModelAdmin):
    list_display = ("id", "meeting", "confidence", "created_at")
    search_fields = ("content", "meeting__title")
    ordering = ("-created_at",)


@admin.register(AIInsight)
class AIInsightAdmin(admin.ModelAdmin):
    list_display = ("id", "meeting", "type", "confidence_score", "created_at")
    list_filter = ("type",)
    search_fields = ("content", "meeting__title")
    ordering = ("-created_at",)
