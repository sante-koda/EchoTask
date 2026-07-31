from django.urls import path

from . import views

urlpatterns = [
    path("", views.MeetingTaskListView.as_view(), name="meeting-task-list"),
]
