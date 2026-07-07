import logging

from celery import shared_task
from django.utils import timezone

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def process_meeting_audio(self, meeting_id):
    from django.db import transaction
    from .models import Meeting

    try:
        meeting = Meeting.objects.select_for_update().get(id=meeting_id)
    except Meeting.DoesNotExist:
        logger.error(f"Meeting {meeting_id} not found for processing.")
        raise self.retry(exc=Exception(f"Meeting {meeting_id} not found"))

    if meeting.processing_status not in (Meeting.ProcessingStatus.UPLOADED, Meeting.ProcessingStatus.NONE):
        logger.info(f"Meeting {meeting_id} already processed or in progress (status={meeting.processing_status}). Skipping.")
        return {"status": "skipped", "meeting_id": meeting_id}

    try:
        with transaction.atomic():
            meeting = Meeting.objects.select_for_update().get(id=meeting_id)

            if meeting.processing_status not in (Meeting.ProcessingStatus.UPLOADED, Meeting.ProcessingStatus.NONE):
                logger.info(f"Meeting {meeting_id} already processed or in progress (status={meeting.processing_status}). Skipping.")
                return {"status": "skipped", "meeting_id": meeting_id}

            meeting.processing_status = Meeting.ProcessingStatus.QUEUED
            meeting.last_processing_stage = Meeting.ProcessingStatus.QUEUED
            meeting.processing_started_at = timezone.now()
            meeting.save(update_fields=["processing_status", "last_processing_stage", "processing_started_at"])

            meeting.processing_status = Meeting.ProcessingStatus.TRANSCRIBING
            meeting.last_processing_stage = Meeting.ProcessingStatus.TRANSCRIBING
            meeting.save(update_fields=["processing_status", "last_processing_stage"])

            meeting.processing_status = Meeting.ProcessingStatus.ANALYZING
            meeting.last_processing_stage = Meeting.ProcessingStatus.ANALYZING
            meeting.save(update_fields=["processing_status", "last_processing_stage"])

            meeting.processing_status = Meeting.ProcessingStatus.COMPLETED
            meeting.last_processing_stage = Meeting.ProcessingStatus.COMPLETED
            meeting.processing_completed_at = timezone.now()
            meeting.status = Meeting.Status.COMPLETED
            meeting.save(update_fields=["processing_status", "last_processing_stage", "processing_completed_at", "status"])

        logger.info(f"Processing completed for meeting {meeting_id}")
        return {"status": "completed", "meeting_id": meeting_id}

    except Exception as exc:
        logger.error(f"Processing failed for meeting {meeting_id}: {exc}")
        try:
            meeting.processing_status = Meeting.ProcessingStatus.FAILED
            meeting.processing_error = str(exc)
            meeting.save(update_fields=["processing_status", "processing_error"])
        except Exception:
            pass
        raise self.retry(exc=exc)
