import logging
import uuid
from datetime import datetime

from celery import shared_task
from django.db import transaction
from django.utils import timezone

from services.ai.exceptions import (
    AIProviderError,
    AllProvidersFailed,
    ValidationError,
)
from services.ai.manager import InsightManager

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3)
def process_ai_insights(self, meeting_id):
    from apps.insights.models import (
        Decision,
        ExtractedTask,
        FollowUp,
        MeetingInsight,
        Question,
        Risk,
    )
    from apps.meetings.models import Meeting, TranscriptSegment

    try:
        meeting = Meeting.objects.get(id=meeting_id)
    except Meeting.DoesNotExist:
        logger.error(f"Meeting {meeting_id} not found for AI processing.")
        raise self.retry(exc=Exception(f"Meeting {meeting_id} not found"), countdown=30)

    if meeting.processing_status not in (
        Meeting.ProcessingStatus.AI_PENDING,
        Meeting.ProcessingStatus.TRANSCRIBED,
    ):
        logger.info(f"Meeting {meeting_id} not ready for AI processing (status={meeting.processing_status}). Skipping.")
        return {"status": "skipped", "meeting_id": meeting_id}

    start_time = timezone.now()

    try:
        with transaction.atomic():
            meeting = Meeting.objects.select_for_update().get(id=meeting_id)

            meeting.processing_status = Meeting.ProcessingStatus.ANALYZING
            meeting.last_processing_stage = Meeting.ProcessingStatus.ANALYZING
            meeting.save(update_fields=["processing_status", "last_processing_stage"])

        insight, created = MeetingInsight.objects.get_or_create(
            meeting=meeting,
            defaults={
                "processing_status": MeetingInsight.ProcessingStatus.ANALYZING,
                "processing_started_at": start_time,
            },
        )
        if not created:
            insight.processing_status = MeetingInsight.ProcessingStatus.ANALYZING
            insight.processing_started_at = start_time
            insight.error_message = ""
            insight.retry_count = self.request.retries
            insight.save(
                update_fields=[
                    "processing_status", "processing_started_at",
                    "error_message", "retry_count",
                ]
            )

        meeting.processing_status = Meeting.ProcessingStatus.VALIDATING
        meeting.last_processing_stage = Meeting.ProcessingStatus.VALIDATING
        meeting.save(update_fields=["processing_status", "last_processing_stage"])

        insight.processing_status = MeetingInsight.ProcessingStatus.VALIDATING
        insight.save(update_fields=["processing_status"])

        transcript = meeting.transcripts.latest("created_at")
        segments = transcript.segments.all().order_by("segment_index")

        segment_data = [
            {
                "id": str(s.id),
                "segment_index": s.segment_index,
                "start_time": s.start_time,
                "end_time": s.end_time,
                "text": s.text,
                "speaker_label": s.speaker_label,
                "confidence": s.confidence,
            }
            for s in segments
        ]

        manager = InsightManager()

        result = manager.generate(
            transcript_segments=segment_data,
            meeting_title=meeting.title,
            meeting_description=meeting.description,
        )

        provider_name = manager.provider_used or "unknown"

        completion_time = timezone.now()
        duration = (completion_time - start_time).total_seconds()

        with transaction.atomic():
            meeting = Meeting.objects.select_for_update().get(id=meeting_id)

            insight.summary = result["summary"]
            insight.model_used = provider_name
            insight.prompt_version = result["prompt_version"]
            insight.processing_status = MeetingInsight.ProcessingStatus.INSIGHTS_READY
            insight.processing_completed_at = completion_time
            insight.processing_duration = duration
            insight.save(
                update_fields=[
                    "summary", "model_used", "prompt_version",
                    "processing_status", "processing_completed_at",
                    "processing_duration",
                ]
            )

            valid_segment_ids = set(
                TranscriptSegment.objects.filter(
                    transcript__meeting=meeting
                ).values_list("id", flat=True)
            )
            segment_map = {
                str(s.id): s
                for s in TranscriptSegment.objects.filter(
                    transcript__meeting=meeting
                )
            }

            ExtractedTask.objects.filter(meeting=meeting).delete()
            Decision.objects.filter(meeting=meeting).delete()
            Risk.objects.filter(meeting=meeting).delete()
            Question.objects.filter(meeting=meeting).delete()
            FollowUp.objects.filter(meeting=meeting).delete()

            def _validate_segment_id(segment_id):
                if segment_id is None:
                    return False
                try:
                    return uuid.UUID(segment_id) in valid_segment_ids
                except (ValueError, AttributeError):
                    return False

            tasks_to_create = []
            for task_data in result["tasks"]:
                seg_id = task_data.get("transcript_segment_id")
                if not _validate_segment_id(seg_id):
                    logger.warning(f"Invalid transcript_segment_id {seg_id} for task, skipping")
                    continue
                tasks_to_create.append(
                    ExtractedTask(
                        meeting=meeting,
                        transcript_segment=segment_map.get(seg_id),
                        title=task_data["title"],
                        description=task_data.get("description") or "",
                        owner=task_data.get("owner") or "",
                        deadline=task_data.get("deadline") or "",
                        confidence=task_data["confidence"],
                        status=ExtractedTask.Status.DRAFT,
                    )
                )
            ExtractedTask.objects.bulk_create(tasks_to_create)

            for task in tasks_to_create:
                if task.owner:
                    from services.email.sendgrid_service import send_task_assignment_email
                    send_task_assignment_email(task, meeting)

            decisions_to_create = []
            for decision_data in result["decisions"]:
                seg_id = decision_data.get("transcript_segment_id")
                if not _validate_segment_id(seg_id):
                    logger.warning(f"Invalid transcript_segment_id {seg_id} for decision, skipping")
                    continue
                decisions_to_create.append(
                    Decision(
                        meeting=meeting,
                        transcript_segment=segment_map.get(seg_id),
                        content=decision_data["content"],
                        confidence=decision_data["confidence"],
                    )
                )
            Decision.objects.bulk_create(decisions_to_create)

            risks_to_create = []
            for risk_data in result["risks"]:
                seg_id = risk_data.get("transcript_segment_id")
                if not _validate_segment_id(seg_id):
                    logger.warning(f"Invalid transcript_segment_id {seg_id} for risk, skipping")
                    continue
                risks_to_create.append(
                    Risk(
                        meeting=meeting,
                        transcript_segment=segment_map.get(seg_id),
                        description=risk_data["description"],
                        confidence=risk_data["confidence"],
                    )
                )
            Risk.objects.bulk_create(risks_to_create)

            questions_to_create = []
            for question_data in result["questions"]:
                seg_id = question_data.get("transcript_segment_id")
                if not _validate_segment_id(seg_id):
                    logger.warning(f"Invalid transcript_segment_id {seg_id} for question, skipping")
                    continue
                questions_to_create.append(
                    Question(
                        meeting=meeting,
                        transcript_segment=segment_map.get(seg_id),
                        content=question_data["content"],
                        confidence=question_data["confidence"],
                    )
                )
            Question.objects.bulk_create(questions_to_create)

            follow_ups_to_create = []
            for follow_up_data in result["follow_ups"]:
                seg_id = follow_up_data.get("transcript_segment_id")
                if not _validate_segment_id(seg_id):
                    logger.warning(f"Invalid transcript_segment_id {seg_id} for follow-up, skipping")
                    continue
                follow_ups_to_create.append(
                    FollowUp(
                        meeting=meeting,
                        transcript_segment=segment_map.get(seg_id),
                        content=follow_up_data["content"],
                        confidence=follow_up_data["confidence"],
                    )
                )
            FollowUp.objects.bulk_create(follow_ups_to_create)

            meeting.processing_status = Meeting.ProcessingStatus.INSIGHTS_READY
            meeting.last_processing_stage = Meeting.ProcessingStatus.INSIGHTS_READY
            meeting.processing_completed_at = completion_time
            meeting.save(
                update_fields=[
                    "processing_status", "last_processing_stage",
                    "processing_completed_at",
                ]
            )

        from apps.notifications.services import build_idempotency_key
        from apps.notifications.tasks import send_notification as send_notif_task
        try:
            send_notif_task.delay(
                notification_type="meeting_processed",
                title="Meeting Analysis Complete",
                message=f"AI insights are ready for \"{meeting.title}\".",
                recipient_id=str(meeting.created_by.id),
                idempotency_key=build_idempotency_key(
                    notification_type="meeting_processed",
                    recipient_id=str(meeting.created_by.id),
                    related_task_id=None,
                    related_meeting_id=str(meeting.id),
                    created_at=completion_time.isoformat(),
                ),
                related_meeting_id=str(meeting.id),
            )
        except Exception:
            logger.exception(f"Failed to send notification for meeting {meeting_id}")

        logger.info(
            "AI processing completed",
            extra={
                "meeting_id": meeting_id,
                "provider": provider_name,
            },
        )
        return {"status": "completed", "meeting_id": meeting_id}

    except (AIProviderError, ValidationError) as exc:
        logger.error(f"AI processing failed for meeting {meeting_id}: {exc}")
        try:
            meeting.processing_status = Meeting.ProcessingStatus.FAILED
            meeting.processing_error = str(exc)
            meeting.save(update_fields=["processing_status", "processing_error"])

            insight, _ = MeetingInsight.objects.get_or_create(
                meeting=meeting,
                defaults={"processing_status": MeetingInsight.ProcessingStatus.FAILED},
            )
            insight.processing_status = MeetingInsight.ProcessingStatus.FAILED
            insight.error_message = str(exc)
            insight.retry_count = self.request.retries
            insight.failure_timestamp = timezone.now()
            insight.save(
                update_fields=[
                    "processing_status", "error_message",
                    "retry_count", "failure_timestamp",
                ]
            )
        except Exception as save_err:
            logger.exception(f"Failed to record AI processing failure for meeting {meeting_id}: {save_err}")

        countdown = 30 * (2 ** self.request.retries)
        raise self.retry(exc=exc, countdown=countdown)

    except Exception as exc:
        logger.error(f"Unexpected AI processing error for meeting {meeting_id}: {exc}")
        try:
            meeting.processing_status = Meeting.ProcessingStatus.FAILED
            meeting.processing_error = str(exc)
            meeting.save(update_fields=["processing_status", "processing_error"])

            insight, _ = MeetingInsight.objects.get_or_create(
                meeting=meeting,
                defaults={"processing_status": MeetingInsight.ProcessingStatus.FAILED},
            )
            insight.processing_status = MeetingInsight.ProcessingStatus.FAILED
            insight.error_message = str(exc)
            insight.retry_count = self.request.retries
            insight.failure_timestamp = timezone.now()
            insight.save(
                update_fields=[
                    "processing_status", "error_message",
                    "retry_count", "failure_timestamp",
                ]
            )
        except Exception as save_err:
            logger.exception(f"Failed to record unexpected failure for meeting {meeting_id}: {save_err}")

        countdown = 30 * (2 ** self.request.retries)
        raise self.retry(exc=exc, countdown=countdown)
