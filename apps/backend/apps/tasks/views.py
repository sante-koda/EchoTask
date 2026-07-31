import logging

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions.task_permissions import CanViewTask, CanUpdateTaskStatus, CanEditTaskAssignment

from apps.meetings.models import Meeting, TranscriptSegment
from apps.meetings.transcript_views import _get_meeting

from .models import Task, TaskActivity
from .serializers import (
    TaskActivitySerializer,
    TaskAssignmentSerializer,
    TaskSerializer,
    TaskSourceSerializer,
    TaskStatusSerializer,
)
from .services import assign_task_owner, log_activity, update_task_status

logger = logging.getLogger(__name__)


class TaskListView(APIView):
    permission_classes = [IsAuthenticated, CanViewTask]

    def get(self, request):
        from django.core.paginator import Paginator
        from django.db.models import Q
        from services.access_control import accessible_meetings
        page = int(request.query_params.get("page", 1))
        page_size = int(request.query_params.get("page_size", 20))
        allowed_meetings = accessible_meetings(request.user)
        tasks = Task.objects.select_related(
            "meeting", "assigned_user"
        ).filter(
            Q(meeting__in=allowed_meetings)
            | Q(assigned_user=request.user)
        ).distinct().order_by("-created_at")
        paginator = Paginator(tasks, page_size)
        page_obj = paginator.get_page(page)
        serializer = TaskSerializer(page_obj.object_list, many=True)
        return Response(
            {
                "success": True,
                "data": {
                    "results": serializer.data,
                    "count": paginator.count,
                    "page": page,
                    "total_pages": paginator.num_pages,
                },
                "error": None,
            }
        )


class TaskDetailView(APIView):
    permission_classes = [IsAuthenticated, CanViewTask]

    def get(self, request, task_id):
        try:
            task = Task.objects.select_related(
                "meeting", "assigned_user", "transcript_segment"
            ).get(id=task_id)
        except Task.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "data": None,
                    "error": {
                        "code": "not_found",
                        "message": "Task not found.",
                    },
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        self.check_object_permissions(request, task)
        serializer = TaskSerializer(task)
        return Response(
            {"success": True, "data": serializer.data, "error": None}
        )


class MeetingTaskListView(APIView):
    permission_classes = [IsAuthenticated, CanViewTask]

    def get(self, request, meeting_id):
        meeting = _get_meeting(self, meeting_id)
        if meeting is None:
            return Response(
                {
                    "success": False,
                    "data": None,
                    "error": {
                        "code": "not_found",
                        "message": "Meeting not found.",
                    },
                },
                status=status.HTTP_404_NOT_FOUND,
            )
        tasks = Task.objects.filter(meeting=meeting).select_related(
            "assigned_user"
        )
        serializer = TaskSerializer(tasks, many=True)
        return Response(
            {"success": True, "data": {"results": serializer.data}, "error": None}
        )


class TaskStatusUpdateView(APIView):
    permission_classes = [IsAuthenticated, CanUpdateTaskStatus]

    def patch(self, request, task_id):
        try:
            task = Task.objects.select_related("meeting", "assigned_user").get(
                id=task_id
            )
        except Task.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "data": None,
                    "error": {
                        "code": "not_found",
                        "message": "Task not found.",
                    },
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        self.check_object_permissions(request, task)
        serializer = TaskStatusSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "data": None,
                    "error": {
                        "code": "validation_error",
                        "message": serializer.errors,
                    },
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        task = update_task_status(task, serializer.validated_data["status"], request.user)
        output = TaskSerializer(task)
        return Response(
            {"success": True, "data": output.data, "error": None}
        )


class TaskAssignmentView(APIView):
    permission_classes = [IsAuthenticated, CanEditTaskAssignment]

    def patch(self, request, task_id):
        try:
            task = Task.objects.select_related("meeting", "assigned_user").get(
                id=task_id
            )
        except Task.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "data": None,
                    "error": {
                        "code": "not_found",
                        "message": "Task not found.",
                    },
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        self.check_object_permissions(request, task)
        serializer = TaskAssignmentSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "data": None,
                    "error": {
                        "code": "validation_error",
                        "message": serializer.errors,
                    },
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            task = assign_task_owner(
                task, serializer.validated_data["assigned_to"], request.user
            )
        except ValueError as e:
            return Response(
                {
                    "success": False,
                    "data": None,
                    "error": {
                        "code": "invalid_user",
                        "message": str(e),
                    },
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        output = TaskSerializer(task)
        return Response(
            {"success": True, "data": output.data, "error": None}
        )


class TaskHistoryView(APIView):
    permission_classes = [IsAuthenticated, CanViewTask]

    def get(self, request, task_id):
        try:
            task = Task.objects.get(id=task_id)
        except Task.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "data": None,
                    "error": {
                        "code": "not_found",
                        "message": "Task not found.",
                    },
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        self.check_object_permissions(request, task)
        activities = TaskActivity.objects.filter(task=task).select_related(
            "performed_by"
        )
        serializer = TaskActivitySerializer(activities, many=True)
        return Response(
            {"success": True, "data": {"results": serializer.data}, "error": None}
        )


class TaskSourceView(APIView):
    permission_classes = [IsAuthenticated, CanViewTask]

    def get(self, request, task_id):
        try:
            task = Task.objects.select_related(
                "meeting", "transcript_segment"
            ).get(id=task_id)
        except Task.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "data": None,
                    "error": {
                        "code": "not_found",
                        "message": "Task not found.",
                    },
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        self.check_object_permissions(request, task)
        segment = task.transcript_segment
        data = {
            "transcript_segment_id": segment.id,
            "timestamp": segment.start_time,
            "text": segment.text,
            "speaker_label": segment.speaker_label,
        }
        serializer = TaskSourceSerializer(data)
        return Response(
            {"success": True, "data": serializer.data, "error": None}
        )
