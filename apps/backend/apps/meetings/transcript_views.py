import logging

from rest_framework import serializers, status
from rest_framework.exceptions import PermissionDenied, NotAuthenticated
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions.meeting_permissions import CanViewMeeting

from .models import Meeting, Transcript, TranscriptSegment

logger = logging.getLogger(__name__)

NOT_FOUND_RESPONSE = {
    "success": False, "data": None,
    "error": {"code": "not_found", "message": "Meeting not found."},
}

NO_TRANSCRIPT_RESPONSE = {
    "success": False, "data": None,
    "error": {
        "code": "no_transcript",
        "message": "No transcript available for this meeting.",
    },
}


class TranscriptSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transcript
        fields = (
            "id",
            "meeting",
            "status",
            "language",
            "detected_language_probability",
            "whisper_model",
            "transcription_version",
            "duration_seconds",
            "processing_started_at",
            "processing_completed_at",
            "processing_duration_seconds",
            "average_confidence",
            "raw_whisper_output_path",
            "created_at",
            "updated_at",
        )
        read_only_fields = fields


class TranscriptSegmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = TranscriptSegment
        fields = (
            "id",
            "transcript",
            "segment_index",
            "start_time",
            "end_time",
            "text",
            "speaker_label",
            "confidence",
            "created_at",
        )
        read_only_fields = fields


def _get_meeting(view, meeting_id):
    try:
        meeting = Meeting.objects.get(id=meeting_id)
    except Meeting.DoesNotExist:
        return None
    try:
        view.check_object_permissions(view.request, meeting)
    except (PermissionDenied, NotAuthenticated):
        return None
    return meeting


class MeetingTranscriptView(APIView):
    permission_classes = [IsAuthenticated, CanViewMeeting]

    def get(self, request, meeting_id):
        meeting = _get_meeting(self, meeting_id)
        if meeting is None:
            logger.warning("API_FAILURE meeting_not_found meeting_id=%s path=transcript", meeting_id)
            return Response(NOT_FOUND_RESPONSE, status=status.HTTP_404_NOT_FOUND)
        try:
            transcript = meeting.transcripts.latest("created_at")
        except Transcript.DoesNotExist:
            return Response(
                NO_TRANSCRIPT_RESPONSE, status=status.HTTP_404_NOT_FOUND,
            )
        serializer = TranscriptSerializer(transcript)
        return Response({"success": True, "data": serializer.data, "error": None})


class MeetingTranscriptSegmentsView(APIView):
    permission_classes = [IsAuthenticated, CanViewMeeting]

    def get(self, request, meeting_id):
        meeting = _get_meeting(self, meeting_id)
        if meeting is None:
            logger.warning("API_FAILURE meeting_not_found meeting_id=%s path=transcript_segments", meeting_id)
            return Response(NOT_FOUND_RESPONSE, status=status.HTTP_404_NOT_FOUND)
        try:
            transcript = meeting.transcripts.latest("created_at")
        except Transcript.DoesNotExist:
            return Response(
                NO_TRANSCRIPT_RESPONSE, status=status.HTTP_404_NOT_FOUND,
            )
        segments = transcript.segments.all().order_by("segment_index")
        serializer = TranscriptSegmentSerializer(segments, many=True)
        return Response({"success": True, "data": serializer.data, "error": None})


class MeetingProcessingStatusView(APIView):
    permission_classes = [IsAuthenticated, CanViewMeeting]

    def get(self, request, meeting_id):
        meeting = _get_meeting(self, meeting_id)
        if meeting is None:
            return Response(NOT_FOUND_RESPONSE, status=status.HTTP_404_NOT_FOUND)
        data = {
            "upload_status": meeting.upload_status,
            "processing_status": meeting.processing_status,
            "last_processing_stage": meeting.last_processing_stage,
            "uploaded_at": meeting.uploaded_at,
            "processing_started_at": meeting.processing_started_at,
            "processing_completed_at": meeting.processing_completed_at,
            "processing_error": meeting.processing_error,
        }
        return Response({"success": True, "data": data, "error": None})
