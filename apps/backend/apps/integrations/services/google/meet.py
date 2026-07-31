import logging

from apps.integrations.models import ExternalMeeting
from apps.meetings.models import Meeting

logger = logging.getLogger(__name__)


def import_meeting(external_meeting, user):
    if external_meeting.import_status == ExternalMeeting.ImportStatus.IMPORTED:
        raise ValueError("Meeting already imported.")

    meeting = Meeting.objects.create(
        title=external_meeting.title,
        description=external_meeting.description,
        meeting_type=Meeting.MeetingType.IMPORTED,
        status=Meeting.Status.DRAFT,
        created_by=user,
        scheduled_start=external_meeting.start_time,
        scheduled_end=external_meeting.end_time,
    )

    external_meeting.import_status = ExternalMeeting.ImportStatus.IMPORTED
    external_meeting.save(update_fields=["import_status"])

    logger.info(
        "Imported external meeting %s as EchoTask meeting %s",
        external_meeting.id,
        meeting.id,
    )

    return meeting
