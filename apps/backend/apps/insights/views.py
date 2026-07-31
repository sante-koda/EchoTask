import logging

from django.http import HttpRequest
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions.insight_permissions import CanAccessInsight
from apps.core.permissions.meeting_permissions import CanViewMeeting

from apps.meetings.models import Meeting
from apps.meetings.transcript_views import _get_meeting

from .models import Decision, ExtractedTask, FollowUp, MeetingInsight, Question, Risk
from .serializers import (
    DecisionSerializer,
    DecisionUpdateSerializer,
    ExtractedTaskSerializer,
    ExtractedTaskUpdateSerializer,
    FollowUpSerializer,
    FollowUpUpdateSerializer,
    MeetingInsightSerializer,
    QuestionSerializer,
    QuestionUpdateSerializer,
    RiskSerializer,
    RiskUpdateSerializer,
)

logger = logging.getLogger(__name__)


class MeetingInsightsView(APIView):
    permission_classes = [IsAuthenticated, CanViewMeeting]

    def get(self, request, meeting_id):
        meeting = _get_meeting(self, meeting_id)
        if meeting is None:
            logger.warning("API_FAILURE meeting_not_found meeting_id=%s path=insights", meeting_id)
            return Response(
                {"success": False, "data": None, "error": {"code": "not_found", "message": "Meeting not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            insight = MeetingInsight.objects.filter(meeting=meeting).latest("created_at")
        except MeetingInsight.DoesNotExist:
            logger.warning("API_FAILURE no_insights meeting_id=%s", meeting_id)
            return Response(
                {"success": False, "data": None, "error": {"code": "no_insights", "message": "No insights available for this meeting."}},
                status=status.HTTP_404_NOT_FOUND,
            )

        if insight.processing_status != MeetingInsight.ProcessingStatus.INSIGHTS_READY:
            return Response(
                {"success": False, "data": None, "error": {"code": "insights_not_ready", "message": "AI insights are still being processed."}},
                status=status.HTTP_409_CONFLICT,
            )

        insight_serializer = MeetingInsightSerializer(insight)
        tasks = ExtractedTaskSerializer(
            ExtractedTask.objects.filter(meeting=meeting).select_related("transcript_segment"), many=True
        )
        decisions = DecisionSerializer(
            Decision.objects.filter(meeting=meeting).select_related("transcript_segment"), many=True
        )
        risks = RiskSerializer(
            Risk.objects.filter(meeting=meeting).select_related("transcript_segment"), many=True
        )
        questions = QuestionSerializer(
            Question.objects.filter(meeting=meeting).select_related("transcript_segment"), many=True
        )
        follow_ups = FollowUpSerializer(
            FollowUp.objects.filter(meeting=meeting).select_related("transcript_segment"), many=True
        )

        data = {
            "insight": insight_serializer.data,
            "tasks": tasks.data,
            "decisions": decisions.data,
            "risks": risks.data,
            "questions": questions.data,
            "follow_ups": follow_ups.data,
        }

        return Response({"success": True, "data": data, "error": None})


class MeetingAIStatusView(APIView):
    permission_classes = [IsAuthenticated, CanViewMeeting]

    def get(self, request, meeting_id):
        meeting = _get_meeting(self, meeting_id)
        if meeting is None:
            return Response(
                {"success": False, "data": None, "error": {"code": "not_found", "message": "Meeting not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            insight = meeting.insights.latest("created_at")
        except MeetingInsight.DoesNotExist:
            return Response(
                {"success": True, "data": {"processing_status": None, "error_message": None}, "error": None}
            )

        data = {
            "processing_status": insight.processing_status,
            "model_used": insight.model_used,
            "prompt_version": insight.prompt_version,
            "processing_started_at": insight.processing_started_at,
            "processing_completed_at": insight.processing_completed_at,
            "processing_duration": insight.processing_duration,
            "error_message": insight.error_message,
            "retry_count": insight.retry_count,
        }

        return Response({"success": True, "data": data, "error": None})


ITEM_MODEL_MAP = {
    "task": (ExtractedTask, ExtractedTaskSerializer, ExtractedTaskUpdateSerializer),
    "decision": (Decision, DecisionSerializer, DecisionUpdateSerializer),
    "risk": (Risk, RiskSerializer, RiskUpdateSerializer),
    "question": (Question, QuestionSerializer, QuestionUpdateSerializer),
    "follow_up": (FollowUp, FollowUpSerializer, FollowUpUpdateSerializer),
}


class BaseExtractedItemDetailView(APIView):
    permission_classes = [IsAuthenticated]

    model = None
    read_serializer = None
    write_serializer = None

    def get(self, request, item_id):
        try:
            obj = self.model.objects.select_related(
                "meeting", "transcript_segment"
            ).get(id=item_id)
        except self.model.DoesNotExist:
            return Response(
                {"success": False, "data": None, "error": {"code": "not_found", "message": "Item not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )
        from apps.meetings.transcript_views import _get_meeting
        meeting = _get_meeting(self, obj.meeting_id)
        if meeting is None:
            return Response(
                {"success": False, "data": None, "error": {"code": "forbidden", "message": "Access denied."}},
                status=status.HTTP_403_FORBIDDEN,
            )
        serializer = self.read_serializer(obj)
        return Response({"success": True, "data": serializer.data, "error": None})

    def patch(self, request, item_id):
        try:
            obj = self.model.objects.get(id=item_id)
        except self.model.DoesNotExist:
            return Response(
                {"success": False, "data": None, "error": {"code": "not_found", "message": "Item not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )
        from apps.meetings.transcript_views import _get_meeting
        meeting = _get_meeting(self, obj.meeting_id)
        if meeting is None:
            return Response(
                {"success": False, "data": None, "error": {"code": "forbidden", "message": "Access denied."}},
                status=status.HTTP_403_FORBIDDEN,
            )
        serializer = self.write_serializer(obj, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(
                {"success": False, "data": None, "error": {"code": "validation_error", "message": serializer.errors}},
                status=status.HTTP_400_BAD_REQUEST,
            )
        serializer.save()
        read = self.read_serializer(obj)
        return Response({"success": True, "data": read.data, "error": None})


class ExtractedTaskDetailView(BaseExtractedItemDetailView):
    model = ExtractedTask
    read_serializer = ExtractedTaskSerializer
    write_serializer = ExtractedTaskUpdateSerializer

    def patch(self, request, item_id):
        try:
            obj = self.model.objects.get(id=item_id)
        except self.model.DoesNotExist:
            return Response(
                {"success": False, "data": None, "error": {"code": "not_found", "message": "Item not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )
        from apps.meetings.transcript_views import _get_meeting
        meeting = _get_meeting(self, obj.meeting_id)
        if meeting is None:
            return Response(
                {"success": False, "data": None, "error": {"code": "forbidden", "message": "Access denied."}},
                status=status.HTTP_403_FORBIDDEN,
            )

        old_owner = obj.owner

        serializer = self.write_serializer(obj, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(
                {"success": False, "data": None, "error": {"code": "validation_error", "message": serializer.errors}},
                status=status.HTTP_400_BAD_REQUEST,
            )
        serializer.save()

        if obj.owner and obj.owner != old_owner:
            from services.email.sendgrid_service import send_task_assignment_email
            send_task_assignment_email(obj, meeting)

        read = self.read_serializer(obj)
        return Response({"success": True, "data": read.data, "error": None})


class ExtractedDecisionDetailView(BaseExtractedItemDetailView):
    model = Decision
    read_serializer = DecisionSerializer
    write_serializer = DecisionUpdateSerializer


class ExtractedRiskDetailView(BaseExtractedItemDetailView):
    model = Risk
    read_serializer = RiskSerializer
    write_serializer = RiskUpdateSerializer


class ExtractedQuestionDetailView(BaseExtractedItemDetailView):
    model = Question
    read_serializer = QuestionSerializer
    write_serializer = QuestionUpdateSerializer


class ExtractedFollowUpDetailView(BaseExtractedItemDetailView):
    model = FollowUp
    read_serializer = FollowUpSerializer
    write_serializer = FollowUpUpdateSerializer


class TaskEmailPreviewView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, item_id):
        try:
            task = ExtractedTask.objects.select_related("meeting").get(id=item_id)
        except ExtractedTask.DoesNotExist:
            return Response(
                {"success": False, "data": None, "error": {"code": "not_found", "message": "Task not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )
        from apps.meetings.transcript_views import _get_meeting
        meeting = _get_meeting(self, task.meeting_id)
        if meeting is None:
            return Response(
                {"success": False, "data": None, "error": {"code": "forbidden", "message": "Access denied."}},
                status=status.HTTP_403_FORBIDDEN,
            )

        owner = request.query_params.get("owner", task.owner or "there")
        description = request.query_params.get("description", task.description)

        from services.email.sendgrid_service import render_task_email_html
        html = render_task_email_html(task, meeting, owner)

        return Response({
            "success": True,
            "data": {
                "html": html,
                "subject": f"Task Assigned: {task.title}",
                "recipient_name": owner,
                "recipient_email": request.query_params.get("assignee_email", task.assignee_email or ""),
            },
            "error": None,
        })


class TaskSendEmailView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, item_id):
        try:
            task = ExtractedTask.objects.select_related("meeting").get(id=item_id)
        except ExtractedTask.DoesNotExist:
            return Response(
                {"success": False, "data": None, "error": {"code": "not_found", "message": "Task not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )
        from apps.meetings.transcript_views import _get_meeting
        meeting = _get_meeting(self, task.meeting_id)
        if meeting is None:
            return Response(
                {"success": False, "data": None, "error": {"code": "forbidden", "message": "Access denied."}},
                status=status.HTTP_403_FORBIDDEN,
            )

        assignee_email = request.data.get("assignee_email", "").strip()
        assignee_name = request.data.get("assignee_name", "").strip()

        if not assignee_email:
            return Response(
                {"success": False, "data": None, "error": {"code": "validation_error", "message": "Recipient email is required."}},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not assignee_name:
            assignee_name = task.owner or "there"

        task.assignee_email = assignee_email
        task.owner = assignee_name
        task.save(update_fields=["assignee_email", "owner"])

        from services.email.sendgrid_service import send_task_assignment_email_to
        sent = send_task_assignment_email_to(task, meeting, assignee_email, assignee_name)

        read = ExtractedTaskSerializer(task)
        return Response({
            "success": True,
            "data": {
                "sent": sent,
                "task": read.data,
            },
            "error": None,
        })
