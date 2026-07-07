from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views
from .upload_view import MeetingUploadView

router = DefaultRouter()
router.register("", views.MeetingViewSet, basename="meeting")

urlpatterns = [
    path("", include(router.urls)),
    path("<uuid:meeting_id>/upload/", MeetingUploadView.as_view(), name="meeting-upload"),
]
