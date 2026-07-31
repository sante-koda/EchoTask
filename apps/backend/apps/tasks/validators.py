from django.db.models import Q

from apps.meetings.models import Meeting, TranscriptSegment


def validate_ai_task_payload(payload: dict, meeting_id: str) -> list[str]:
    errors = []

    title = payload.get("title")
    if not title:
        errors.append("title is required")

    transcript_segment_id = payload.get("transcript_segment_id")
    if not transcript_segment_id:
        errors.append("transcript_segment_id is required")
    else:
        try:
            segment = TranscriptSegment.objects.get(
                Q(id=transcript_segment_id) & Q(transcript__meeting__id=meeting_id)
            )
            payload["_resolved_segment"] = segment
        except TranscriptSegment.DoesNotExist:
            errors.append(
                f"transcript_segment_id {transcript_segment_id} does not exist "
                f"or does not belong to meeting {meeting_id}"
            )

    meeting_exists = Meeting.objects.filter(id=meeting_id).exists()
    if not meeting_exists:
        errors.append(f"meeting {meeting_id} does not exist")

    confidence = payload.get("confidence")
    if confidence is None:
        errors.append("confidence score is required")

    assigned_user = payload.get("owner")
    if assigned_user:
        from django.contrib.auth import get_user_model

        User = get_user_model()
        user_exists = User.objects.filter(id=assigned_user).exists()
        if not user_exists:
            errors.append(f"assigned user {assigned_user} does not exist")

    return errors
