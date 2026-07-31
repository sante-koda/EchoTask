from django.urls import path

from .views import AISettingsView, MeetingSettingsView, NotificationSettingsView, SettingsView

urlpatterns = [
    path("settings/", SettingsView.as_view(), name="settings"),
    path("settings/notifications/", NotificationSettingsView.as_view(), name="settings-notifications"),
    path("settings/ai/", AISettingsView.as_view(), name="settings-ai"),
    path("settings/meetings/", MeetingSettingsView.as_view(), name="settings-meetings"),
]
