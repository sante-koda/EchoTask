import json
import logging
import os
import tempfile
from pathlib import Path

from celery import shared_task
from celery.exceptions import Retry
from django.conf import settings
from django.db import transaction
from django.utils import timezone

from services.transcription.chunker import (
    chunk_audio,
    cleanup_chunks,
    get_audio_duration,
    normalize_audio,
    validate_chunk,
)
from services.transcription.manager import TranscriptionManager
from services.transcription.merge import merge_transcripts

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3)
def transcribe_meeting(self, meeting_id):
    from apps.meetings.models import Meeting

    try:
        meeting = Meeting.objects.get(id=meeting_id)
    except Meeting.DoesNotExist:
        logger.error(f"Meeting {meeting_id} not found for transcription.")
        raise self.retry(exc=Exception(f"Meeting {meeting_id} not found"), countdown=30)

    if not meeting.storage_path:
        logger.error(f"Meeting {meeting_id} has no audio file.")
        meeting.processing_status = Meeting.ProcessingStatus.FAILED
        meeting.processing_error = "No audio file found"
        meeting.save(update_fields=["processing_status", "processing_error"])
        return {"status": "failed", "error": "No audio file"}

    audio_path = Path(settings.MEDIA_ROOT) / meeting.storage_path
    if not audio_path.exists():
        logger.error(
            f"Audio file not found on disk for meeting {meeting_id}: {audio_path}"
        )
        meeting.processing_status = Meeting.ProcessingStatus.FAILED
        meeting.processing_error = "Audio file not found on disk"
        meeting.save(update_fields=["processing_status", "processing_error"])
        return {"status": "failed", "error": "Audio file not found"}

    file_size = meeting.file_size or 0
    audio_duration = get_audio_duration(str(audio_path))

    logger.info(
        "Transcription pipeline starting",
        extra={
            "meeting_id": meeting_id,
            "file_size_bytes": file_size,
            "audio_duration_seconds": audio_duration,
        },
    )

    manager = TranscriptionManager()

    try:
        meeting.processing_status = Meeting.ProcessingStatus.TRANSCRIBING
        meeting.last_processing_stage = Meeting.ProcessingStatus.TRANSCRIBING
        meeting.save(update_fields=["processing_status", "last_processing_stage"])

        transcript_id = manager.submit_audio(str(audio_path))

        meeting.assemblyai_transcript_id = transcript_id
        meeting.processing_status = Meeting.ProcessingStatus.TRANSCRIPTION_SUBMITTED
        meeting.last_processing_stage = Meeting.ProcessingStatus.TRANSCRIPTION_SUBMITTED
        meeting.save(
            update_fields=[
                "assemblyai_transcript_id",
                "processing_status",
                "last_processing_stage",
            ]
        )

        logger.info(
            "Submitted transcription job",
            extra={
                "meeting_id": meeting_id,
                "transcript_id": transcript_id,
                "provider": "assemblyai",
            },
        )

        poll_transcription.delay(meeting_id)

        return {
            "status": "submitted",
            "meeting_id": meeting_id,
            "transcript_id": transcript_id,
        }

    except Exception as exc:
        logger.error(f"Transcription submission failed for meeting {meeting_id}: {exc}")
        try:
            meeting.processing_status = Meeting.ProcessingStatus.FAILED
            meeting.processing_error = str(exc)
            meeting.save(update_fields=["processing_status", "processing_error"])
        except Exception:
            pass

        enabled = getattr(settings, "ENABLE_LOCAL_TRANSCRIPTION_FALLBACK", False)
        if enabled:
            logger.info("Local fallback enabled, falling back to synchronous Whisper")
            return _fallback_transcribe(meeting_id, str(audio_path), meeting)

        countdown = 30 * (2 ** self.request.retries)
        raise self.retry(exc=exc, countdown=countdown)


@shared_task(bind=True, max_retries=60)
def poll_transcription(self, meeting_id):
    from apps.meetings.models import Meeting, Transcript, TranscriptSegment

    try:
        meeting = Meeting.objects.get(id=meeting_id)
    except Meeting.DoesNotExist:
        logger.error(f"Meeting {meeting_id} not found for polling.")
        return {"status": "failed", "error": "Meeting not found"}

    if meeting.processing_status == Meeting.ProcessingStatus.FAILED:
        logger.info(f"Meeting {meeting_id} already marked FAILED, skipping poll.")
        return {"status": "skipped", "reason": "already failed"}

    transcript_id = meeting.assemblyai_transcript_id
    if not transcript_id:
        logger.error(f"Meeting {meeting_id} has no AssemblyAI transcript ID stored.")
        meeting.processing_status = Meeting.ProcessingStatus.FAILED
        meeting.processing_error = "No AssemblyAI transcript ID"
        meeting.save(update_fields=["processing_status", "processing_error"])
        return {"status": "failed", "error": "No transcript ID"}

    if not meeting.storage_path:
        logger.error(f"Meeting {meeting_id} has no audio file path for polling.")
        meeting.processing_status = Meeting.ProcessingStatus.FAILED
        meeting.processing_error = "No audio file path"
        meeting.save(update_fields=["processing_status", "processing_error"])
        return {"status": "failed", "error": "No audio path"}

    audio_path = str(Path(settings.MEDIA_ROOT) / meeting.storage_path)

    manager = TranscriptionManager()

    try:
        status = manager.poll_transcript(transcript_id)

        logger.info(
            "Polling transcription status",
            extra={
                "meeting_id": meeting_id,
                "transcript_id": transcript_id,
                "status": status.get("status"),
                "completed": status.get("completed", False),
            },
        )

        if not status["completed"]:
            meeting.processing_status = Meeting.ProcessingStatus.TRANSCRIPTION_PROCESSING
            meeting.last_processing_stage = Meeting.ProcessingStatus.TRANSCRIPTION_PROCESSING
            meeting.save(update_fields=["processing_status", "last_processing_stage"])

            logger.info(
                "Still processing",
                extra={
                    "meeting_id": meeting_id,
                    "transcript_id": transcript_id,
                    "status": status.get("status"),
                },
            )

            raise self.retry(countdown=30)

        if "error" in status:
            error_msg = status["error"]
            logger.error(
                "Permanent failure",
                extra={
                    "meeting_id": meeting_id,
                    "transcript_id": transcript_id,
                    "error": error_msg,
                },
            )

            enabled = getattr(settings, "ENABLE_LOCAL_TRANSCRIPTION_FALLBACK", False)
            if enabled:
                logger.info(
                    "Fallback invoked",
                    extra={
                        "meeting_id": meeting_id,
                        "fallback_provider": "whisper",
                        "reason": error_msg,
                    },
                )
                result = _fallback_transcribe(meeting_id, audio_path, meeting)
                return result

            meeting.processing_status = Meeting.ProcessingStatus.FAILED
            meeting.processing_error = error_msg
            meeting.save(update_fields=["processing_status", "processing_error"])
            return {"status": "failed", "error": error_msg}

        logger.info(
            "Completed",
            extra={
                "meeting_id": meeting_id,
                "transcript_id": transcript_id,
            },
        )

        start_time = timezone.now()
        result = manager.fetch_result(transcript_id, audio_path)
        processing_completed_at = timezone.now()
        processing_duration = (processing_completed_at - start_time).total_seconds()

        raw_output_path = None
        if result.raw_output:
            raw_dir = (
                Path(settings.MEDIA_ROOT)
                / "transcriptions" / "raw" / str(meeting_id)
            )
            raw_dir.mkdir(parents=True, exist_ok=True)
            raw_file = raw_dir / "raw_transcription_output.json"
            with open(raw_file, "w") as f:
                json.dump(result.raw_output, f, indent=2)
            raw_output_path = str(raw_file.relative_to(settings.MEDIA_ROOT))

        with transaction.atomic():
            transcript, created = Transcript.objects.update_or_create(
                meeting=meeting,
                transcription_version=1,
                defaults={
                    "status": Transcript.Status.COMPLETED,
                    "language": result.language,
                    "detected_language_probability": result.language_probability,
                    "whisper_model": result.model_name,
                    "duration_seconds": result.duration,
                    "processing_started_at": start_time,
                    "processing_completed_at": processing_completed_at,
                    "processing_duration_seconds": processing_duration,
                    "average_confidence": (
                        sum(s.confidence for s in result.segments)
                        / len(result.segments)
                        if result.segments else 0.0
                    ),
                    "raw_whisper_output_path": raw_output_path or "",
                },
            )

            transcript.segments.all().delete()
            TranscriptSegment.objects.bulk_create([
                TranscriptSegment(
                    transcript=transcript,
                    segment_index=s.segment_index,
                    start_time=s.start_time,
                    end_time=s.end_time,
                    text=s.text,
                    speaker_label=s.speaker_label,
                    confidence=s.confidence,
                )
                for s in result.segments
            ])

        meeting.processing_status = Meeting.ProcessingStatus.TRANSCRIBED
        meeting.last_processing_stage = Meeting.ProcessingStatus.TRANSCRIBED
        meeting.processing_completed_at = processing_completed_at
        meeting.save(
            update_fields=[
                "processing_status", "last_processing_stage",
                "processing_completed_at",
            ]
        )

        from workers.tasks.ai_processing import process_ai_insights

        process_ai_insights.delay(meeting_id)

        logger.info(
            "Transcription completed",
            extra={
                "meeting_id": meeting_id,
                "provider": result.model_name,
                "provider_used": manager.provider_used,
                "segments": len(result.segments),
                "duration": result.duration,
                "processing_duration": processing_duration,
            },
        )
        return {"status": "completed", "meeting_id": meeting_id}

    except Retry:
        raise

    except Exception as exc:
        logger.error(f"Poll transcription failed for meeting {meeting_id}: {exc}")

        if getattr(settings, "ENABLE_LOCAL_TRANSCRIPTION_FALLBACK", False):
            logger.info(
                "Fallback invoked",
                extra={
                    "meeting_id": meeting_id,
                    "fallback_provider": "whisper",
                    "reason": str(exc),
                },
            )
            try:
                return _fallback_transcribe(meeting_id, audio_path, meeting)
            except Exception:
                pass

        is_last_retry = self.request.retries >= self.max_retries - 1
        try:
            meeting = Meeting.objects.get(id=meeting_id)
            meeting.processing_status = Meeting.ProcessingStatus.FAILED
            meeting.processing_error = str(exc)
            meeting.save(update_fields=["processing_status", "processing_error"])
        except Exception:
            pass

        if is_last_retry:
            logger.error(f"Poll transcription exhausted retries for meeting {meeting_id}")
            return {"status": "failed", "error": str(exc)}

        raise self.retry(exc=exc, countdown=30)


def _fallback_transcribe(meeting_id, audio_path, meeting):
    from apps.meetings.models import Transcript, TranscriptSegment

    chunk_duration = getattr(settings, "CHUNK_DURATION_MINUTES", 30)
    audio_duration = get_audio_duration(audio_path)
    needs_chunking = audio_duration > chunk_duration * 60

    start_time = timezone.now()
    file_size = meeting.file_size or 0

    logger.info(
        "Fallback transcription via local Whisper",
        extra={
            "meeting_id": meeting_id,
            "file_size_bytes": file_size,
            "audio_duration_seconds": audio_duration,
            "needs_chunking": needs_chunking,
        },
    )

    try:
        meeting.processing_status = Meeting.ProcessingStatus.TRANSCRIBING
        meeting.last_processing_stage = Meeting.ProcessingStatus.TRANSCRIBING
        meeting.save(update_fields=["processing_status", "last_processing_stage"])

        manager = TranscriptionManager()

        if needs_chunking:
            with tempfile.TemporaryDirectory() as tmp_dir:
                normalized_path = os.path.join(tmp_dir, "normalized.wav")
                normalize_audio(audio_path, normalized_path)

                chunk_dir = os.path.join(tmp_dir, "chunks")
                chunks = chunk_audio(
                    normalized_path,
                    chunk_duration_minutes=chunk_duration,
                    output_dir=chunk_dir,
                )

                for chunk in chunks:
                    validate_chunk(chunk)

                results = []
                chunk_offsets = []

                for chunk in chunks:
                    chunk_result = manager.transcribe(chunk.path)
                    results.append(chunk_result)
                    chunk_offsets.append(chunk.start_offset)

                merged = merge_transcripts(results, chunk_offsets)
                cleanup_chunks(chunks)
                result = merged
        else:
            result = manager.transcribe(audio_path)

        processing_completed_at = timezone.now()
        processing_duration = (processing_completed_at - start_time).total_seconds()

        raw_output_path = None
        if result.raw_output:
            raw_dir = (
                Path(settings.MEDIA_ROOT)
                / "transcriptions" / "raw" / str(meeting_id)
            )
            raw_dir.mkdir(parents=True, exist_ok=True)
            raw_file = raw_dir / "raw_transcription_output.json"
            with open(raw_file, "w") as f:
                json.dump(result.raw_output, f, indent=2)
            raw_output_path = str(raw_file.relative_to(settings.MEDIA_ROOT))

        with transaction.atomic():
            transcript, created = Transcript.objects.update_or_create(
                meeting=meeting,
                transcription_version=1,
                defaults={
                    "status": Transcript.Status.COMPLETED,
                    "language": result.language,
                    "detected_language_probability": result.language_probability,
                    "whisper_model": result.model_name,
                    "duration_seconds": result.duration,
                    "processing_started_at": start_time,
                    "processing_completed_at": processing_completed_at,
                    "processing_duration_seconds": processing_duration,
                    "average_confidence": (
                        sum(s.confidence for s in result.segments)
                        / len(result.segments)
                        if result.segments else 0.0
                    ),
                    "raw_whisper_output_path": raw_output_path or "",
                },
            )

            transcript.segments.all().delete()
            TranscriptSegment.objects.bulk_create([
                TranscriptSegment(
                    transcript=transcript,
                    segment_index=s.segment_index,
                    start_time=s.start_time,
                    end_time=s.end_time,
                    text=s.text,
                    speaker_label=s.speaker_label,
                    confidence=s.confidence,
                )
                for s in result.segments
            ])

        meeting.processing_status = Meeting.ProcessingStatus.TRANSCRIBED
        meeting.last_processing_stage = Meeting.ProcessingStatus.TRANSCRIBED
        meeting.processing_completed_at = processing_completed_at
        meeting.save(
            update_fields=[
                "processing_status", "last_processing_stage",
                "processing_completed_at",
            ]
        )

        from workers.tasks.ai_processing import process_ai_insights
        process_ai_insights.delay(meeting_id)

        logger.info(
            "Fallback transcription completed",
            extra={
                "meeting_id": meeting_id,
                "provider": result.model_name,
                "provider_used": manager.provider_used,
                "segments": len(result.segments),
                "duration": result.duration,
                "processing_duration": processing_duration,
                "chunked": needs_chunking,
            },
        )
        return {"status": "completed", "meeting_id": meeting_id, "fallback": True}

    except Exception as exc:
        logger.error(f"Fallback transcription failed for meeting {meeting_id}: {exc}")
        try:
            meeting.processing_status = Meeting.ProcessingStatus.FAILED
            meeting.processing_error = str(exc)
            meeting.save(update_fields=["processing_status", "processing_error"])
        except Exception:
            pass
        raise


@shared_task(bind=True, max_retries=3)
def recover_stuck_transcriptions(self):
    from django.utils import timezone as tz
    from datetime import timedelta
    from apps.meetings.models import Meeting

    stuck_cutoff = tz.now() - timedelta(minutes=45)
    stuck_meetings = Meeting.objects.filter(
        processing_status__in=[
            Meeting.ProcessingStatus.TRANSCRIBING,
            Meeting.ProcessingStatus.TRANSCRIPTION_PROCESSING,
        ],
        updated_at__lt=stuck_cutoff,
    )

    recovered = 0
    for meeting in stuck_meetings:
        try:
            meeting.processing_status = Meeting.ProcessingStatus.FAILED
            meeting.processing_error = "Stuck in transcription — recovered by beat task"
            meeting.save(update_fields=["processing_status", "processing_error"])
            logger.warning(
                "Recovered stuck transcription",
                extra={
                    "meeting_id": str(meeting.id),
                    "previous_status": meeting.processing_status,
                },
            )
            recovered += 1
        except Exception:
            logger.exception(f"Failed to recover stuck meeting {meeting.id}")

    if recovered:
        logger.info("Transcription recovery complete", extra={"recovered": recovered})
    return {"recovered": recovered}
