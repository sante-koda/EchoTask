import logging

from rest_framework import status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions.meeting_permissions import CanEditMeeting

from .models import Meeting
from .upload_service import (
    UploadValidationError,
    sanitize_filename,
    store_upload,
    validate_upload,
)
from .serializers import MeetingSerializer

logger = logging.getLogger(__name__)

PROCESSING_IN_PROGRESS = {
    Meeting.ProcessingStatus.UPLOADED,
    Meeting.ProcessingStatus.QUEUED,
    Meeting.ProcessingStatus.TRANSCRIBING,
    Meeting.ProcessingStatus.ANALYZING,
}


class MeetingUploadView(APIView):
    permission_classes = [IsAuthenticated, CanEditMeeting]
    parser_classes = [MultiPartParser, FormParser]

    def get_meeting(self, meeting_id, user):
        try:
            meeting = Meeting.objects.get(id=meeting_id)
        except Meeting.DoesNotExist:
            return None

        try:
            self.check_object_permissions(self.request, meeting)
        except Exception:
            return None
        return meeting

    def post(self, request, meeting_id):
        meeting = self.get_meeting(meeting_id, request.user)
        if meeting is None:
            return Response(
                {"success": False, "data": None, "error": {"code": "not_found", "message": "Meeting not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )

        if meeting.processing_status in PROCESSING_IN_PROGRESS:
            return Response(
                {"success": False, "data": None, "error": {"code": "processing_in_progress", "message": "Meeting upload or processing is already in progress."}},
                status=status.HTTP_409_CONFLICT,
            )

        file_obj = request.FILES.get("file")
        if not file_obj:
            return Response(
                {"success": False, "data": None, "error": {"code": "missing_file", "message": "No file provided."}},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            mime_type, ext = validate_upload(file_obj)
        except UploadValidationError as e:
            meeting.upload_status = Meeting.UploadStatus.FAILED
            meeting.processing_error = str(e)
            meeting.save(update_fields=["upload_status", "processing_error"])
            return Response(
                {"success": False, "data": None, "error": {"code": "validation_error", "message": str(e)}},
                status=status.HTTP_400_BAD_REQUEST,
            )

        original_filename = sanitize_filename(file_obj.name or f"audio.{ext}")

        try:
            store_upload(meeting, file_obj, original_filename, mime_type)
        except OSError as e:
            meeting.upload_status = Meeting.UploadStatus.FAILED
            meeting.processing_error = f"Storage unavailable: {e}"
            meeting.save(update_fields=["upload_status", "processing_error"])
            logger.error(f"Storage unavailable for meeting {meeting.id}: {e}")
            return Response(
                {"success": False, "data": None, "error": {"code": "storage_error", "message": "Storage unavailable. Please try again."}},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        try:
            from .tasks import process_meeting_audio

            process_meeting_audio.delay(str(meeting.id))
        except Exception as e:
            logger.error(f"Failed to enqueue processing task for meeting {meeting.id}: {e}")

        serializer = MeetingSerializer(meeting)
        return Response(
            {"success": True, "data": serializer.data, "error": None},
            status=status.HTTP_200_OK,
        )
