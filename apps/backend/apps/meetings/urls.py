from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views
from .transcript_views import (
    MeetingProcessingStatusView,
    MeetingTranscriptSegmentsView,
    MeetingTranscriptView,
)
from .upload_view import MeetingUploadView

router = DefaultRouter()
router.register("", views.MeetingViewSet, basename="meeting")

urlpatterns = [
    path("", include(router.urls)),
    path(
        "<uuid:meeting_id>/upload/",
        MeetingUploadView.as_view(),
        name="meeting-upload",
    ),
    path(
        "<uuid:meeting_id>/transcript/",
        MeetingTranscriptView.as_view(),
        name="meeting-transcript",
    ),
    path(
        "<uuid:meeting_id>/transcript/segments/",
        MeetingTranscriptSegmentsView.as_view(),
        name="meeting-transcript-segments",
    ),
    path(
        "<uuid:meeting_id>/processing-status/",
        MeetingProcessingStatusView.as_view(),
        name="meeting-processing-status",
    ),
]
