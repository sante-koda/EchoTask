from django.urls import path

from .views import (
    CalendarEventListView,
    CalendarSyncView,
    GoogleCallbackView,
    GoogleConnectView,
    GoogleDisconnectView,
    GoogleMeetImportView,
    GoogleMeetListView,
    IntegrationListView,
)

urlpatterns = [
    path("integrations/", IntegrationListView.as_view(), name="integration-list"),
    path("integrations/google/connect/", GoogleConnectView.as_view(), name="google-connect"),
    path("integrations/google/callback/", GoogleCallbackView.as_view(), name="google-callback"),
    path("integrations/google/disconnect/", GoogleDisconnectView.as_view(), name="google-disconnect"),
    path("integrations/google/calendar/sync/", CalendarSyncView.as_view(), name="calendar-sync"),
    path("integrations/google/calendar/events/", CalendarEventListView.as_view(), name="calendar-events"),
    path("integrations/google/meetings/", GoogleMeetListView.as_view(), name="google-meetings"),
    path("integrations/google/meetings/<uuid:pk>/import/", GoogleMeetImportView.as_view(), name="google-meeting-import"),
]
