from django.urls import path

from . import views

urlpatterns = [
    path(
        "<uuid:meeting_id>/insights/",
        views.MeetingInsightsView.as_view(),
        name="meeting-insights",
    ),
    path(
        "<uuid:meeting_id>/ai-status/",
        views.MeetingAIStatusView.as_view(),
        name="meeting-ai-status",
    ),
    path(
        "tasks/<uuid:item_id>/",
        views.ExtractedTaskDetailView.as_view(),
        name="extracted-task-detail",
    ),
    path(
        "tasks/<uuid:item_id>/email-preview/",
        views.TaskEmailPreviewView.as_view(),
        name="task-email-preview",
    ),
    path(
        "tasks/<uuid:item_id>/send-email/",
        views.TaskSendEmailView.as_view(),
        name="task-send-email",
    ),
    path(
        "decisions/<uuid:item_id>/",
        views.ExtractedDecisionDetailView.as_view(),
        name="extracted-decision-detail",
    ),
    path(
        "risks/<uuid:item_id>/",
        views.ExtractedRiskDetailView.as_view(),
        name="extracted-risk-detail",
    ),
    path(
        "questions/<uuid:item_id>/",
        views.ExtractedQuestionDetailView.as_view(),
        name="extracted-question-detail",
    ),
    path(
        "follow-ups/<uuid:item_id>/",
        views.ExtractedFollowUpDetailView.as_view(),
        name="extracted-follow-up-detail",
    ),
]
