from .models import Meeting


class MeetingService:
    VALID_TRANSITIONS = {
        Meeting.Status.DRAFT: [Meeting.Status.SCHEDULED],
        Meeting.Status.SCHEDULED: [Meeting.Status.DRAFT, Meeting.Status.RECORDING],
        Meeting.Status.RECORDING: [Meeting.Status.PROCESSING],
        Meeting.Status.PROCESSING: [Meeting.Status.COMPLETED],
        Meeting.Status.COMPLETED: [Meeting.Status.ARCHIVED],
        Meeting.Status.ARCHIVED: [],
    }

    @staticmethod
    def can_transition(from_status, to_status):
        return to_status in MeetingService.VALID_TRANSITIONS.get(from_status, [])
