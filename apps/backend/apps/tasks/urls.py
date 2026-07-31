from django.urls import path

from . import views

urlpatterns = [
    path("", views.TaskListView.as_view(), name="task-list"),
    path(
        "<uuid:task_id>/",
        views.TaskDetailView.as_view(),
        name="task-detail",
    ),
    path(
        "<uuid:task_id>/status/",
        views.TaskStatusUpdateView.as_view(),
        name="task-status-update",
    ),
    path(
        "<uuid:task_id>/assignment/",
        views.TaskAssignmentView.as_view(),
        name="task-assignment",
    ),
    path(
        "<uuid:task_id>/history/",
        views.TaskHistoryView.as_view(),
        name="task-history",
    ),
    path(
        "<uuid:task_id>/source/",
        views.TaskSourceView.as_view(),
        name="task-source",
    ),
]
