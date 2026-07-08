import json
import logging
import os
import subprocess
import tempfile
from functools import lru_cache
from pathlib import Path

from celery import shared_task
from django.conf import settings
from django.db import transaction
from django.utils import timezone

logger = logging.getLogger(__name__)


@lru_cache(maxsize=1)
def _get_model(name):
    from faster_whisper import WhisperModel
    return WhisperModel(name, device="cpu", compute_type="int8")


@shared_task(bind=True, max_retries=3)
def transcribe_meeting(self, meeting_id):
    from apps.meetings.models import Meeting, Transcript, TranscriptSegment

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

    start_time = timezone.now()

    try:
        meeting.processing_status = Meeting.ProcessingStatus.TRANSCRIBING
        meeting.last_processing_stage = Meeting.ProcessingStatus.TRANSCRIBING
        meeting.save(update_fields=["processing_status", "last_processing_stage"])

        with tempfile.TemporaryDirectory() as tmp_dir:
            normalized_path = os.path.join(tmp_dir, "normalized.wav")

            try:
                result = subprocess.run(
                    [
                        "ffmpeg", "-y", "-i", str(audio_path),
                        "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le",
                        normalized_path,
                    ],
                    capture_output=True, text=True,
                    timeout=300,
                )
            except subprocess.TimeoutExpired:
                raise RuntimeError(
                    f"FFmpeg normalization timed out for {audio_path}"
                )
            if result.returncode != 0:
                raise RuntimeError(f"FFmpeg normalization failed: {result.stderr}")

            whisper_model_name = os.environ.get("WHISPER_MODEL", "small")

            model = _get_model(whisper_model_name)
            segments, info = model.transcribe(normalized_path, beam_size=5)

            detected_language = info.language
            detected_language_probability = info.language_probability
            duration = info.duration

            raw_segments = []
            db_segments = []
            total_confidence = 0.0
            segment_count = 0

            for i, segment in enumerate(segments):
                raw_segments.append({
                    "segment_index": i,
                    "start": segment.start,
                    "end": segment.end,
                    "text": segment.text.strip(),
                    "avg_logprob": segment.avg_logprob,
                    "no_speech_prob": segment.no_speech_prob,
                    "compression_ratio": segment.compression_ratio,
                })
                confidence = max(0.0, min(1.0, 2.0 ** segment.avg_logprob))
                db_segments.append({
                    "segment_index": i,
                    "start_time": segment.start,
                    "end_time": segment.end,
                    "text": segment.text.strip(),
                    "speaker_label": "Speaker Unknown",
                    "confidence": confidence,
                })
                total_confidence += confidence
                segment_count += 1

            average_confidence = (
                total_confidence / segment_count if segment_count > 0 else 0.0
            )

            raw_dir = (
                Path(settings.MEDIA_ROOT)
                / "transcriptions" / "raw" / str(meeting_id)
            )
            raw_dir.mkdir(parents=True, exist_ok=True)
            raw_output_path = raw_dir / "raw_whisper_output.json"

            raw_output = {
                "model": whisper_model_name,
                "language": detected_language,
                "language_probability": detected_language_probability,
                "duration_seconds": duration,
                "segments": raw_segments,
            }

            with open(raw_output_path, "w") as f:
                json.dump(raw_output, f, indent=2)

            processing_completed_at = timezone.now()
            processing_duration = (processing_completed_at - start_time).total_seconds()

            with transaction.atomic():
                transcript, created = Transcript.objects.update_or_create(
                    meeting=meeting,
                    transcription_version=1,
                    defaults={
                        "status": Transcript.Status.COMPLETED,
                        "language": detected_language,
                        "detected_language_probability": detected_language_probability,
                        "whisper_model": whisper_model_name,
                        "duration_seconds": duration,
                        "processing_started_at": start_time,
                        "processing_completed_at": processing_completed_at,
                        "processing_duration_seconds": processing_duration,
                        "average_confidence": average_confidence,
                        "raw_whisper_output_path": str(raw_output_path.relative_to(settings.MEDIA_ROOT)),
                    },
                )

                transcript.segments.all().delete()
                TranscriptSegment.objects.bulk_create([
                    TranscriptSegment(
                        transcript=transcript,
                        segment_index=s["segment_index"],
                        start_time=s["start_time"],
                        end_time=s["end_time"],
                        text=s["text"],
                        speaker_label=s["speaker_label"],
                        confidence=s["confidence"],
                    )
                    for s in db_segments
                ])

            meeting.processing_status = Meeting.ProcessingStatus.AI_PENDING
            meeting.last_processing_stage = Meeting.ProcessingStatus.TRANSCRIBED
            meeting.processing_completed_at = processing_completed_at
            meeting.save(
                update_fields=[
                    "processing_status", "last_processing_stage",
                    "processing_completed_at",
                ]
            )

        logger.info(f"Transcription completed for meeting {meeting_id}")
        return {"status": "completed", "meeting_id": meeting_id}

    except Exception as exc:
        logger.error(f"Transcription failed for meeting {meeting_id}: {exc}")
        try:
            meeting.processing_status = Meeting.ProcessingStatus.FAILED
            meeting.processing_error = str(exc)
            meeting.save(update_fields=["processing_status", "processing_error"])
        except Exception:
            pass

        countdown = 30 * (2 ** self.request.retries)
        raise self.retry(exc=exc, countdown=countdown)
