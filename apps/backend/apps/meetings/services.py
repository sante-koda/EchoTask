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

    UPLOAD_TRANSITIONS = {
        Meeting.ProcessingStatus.NONE: [Meeting.ProcessingStatus.UPLOADED],
        Meeting.ProcessingStatus.UPLOADED: [Meeting.ProcessingStatus.QUEUED],
        Meeting.ProcessingStatus.QUEUED: [Meeting.ProcessingStatus.TRANSCRIBING],
        Meeting.ProcessingStatus.TRANSCRIBING: [Meeting.ProcessingStatus.TRANSCRIPTION_SUBMITTED, Meeting.ProcessingStatus.FAILED],
        Meeting.ProcessingStatus.TRANSCRIPTION_SUBMITTED: [Meeting.ProcessingStatus.TRANSCRIPTION_PROCESSING, Meeting.ProcessingStatus.FAILED],
        Meeting.ProcessingStatus.TRANSCRIPTION_PROCESSING: [Meeting.ProcessingStatus.TRANSCRIBED, Meeting.ProcessingStatus.FAILED],
        Meeting.ProcessingStatus.TRANSCRIBED: [Meeting.ProcessingStatus.AI_PENDING, Meeting.ProcessingStatus.ANALYZING],
        Meeting.ProcessingStatus.AI_PENDING: [Meeting.ProcessingStatus.ANALYZING, Meeting.ProcessingStatus.FAILED],
        Meeting.ProcessingStatus.ANALYZING: [Meeting.ProcessingStatus.VALIDATING, Meeting.ProcessingStatus.FAILED],
        Meeting.ProcessingStatus.VALIDATING: [Meeting.ProcessingStatus.INSIGHTS_READY, Meeting.ProcessingStatus.FAILED],
        Meeting.ProcessingStatus.INSIGHTS_READY: [Meeting.ProcessingStatus.COMPLETED],
        Meeting.ProcessingStatus.FAILED: [],
        Meeting.ProcessingStatus.COMPLETED: [],
    }

    @staticmethod
    def can_transition(from_status, to_status):
        return to_status in MeetingService.VALID_TRANSITIONS.get(from_status, [])

    @staticmethod
    def can_transition_processing(from_status, to_status):
        return to_status in MeetingService.UPLOAD_TRANSITIONS.get(from_status, [])

    @staticmethod
    def add_assignee_to_meetings(user):
        """Add a user as participant to every meeting where they are an assigned task assignee."""
        from apps.insights.models import ExtractedTask

        meeting_ids = (
            ExtractedTask.objects.filter(assignee_email__iexact=user.email)
            .values_list("meeting_id", flat=True)
            .distinct()
        )
        meetings = Meeting.objects.filter(id__in=list(meeting_ids))
        for meeting in meetings:
            meeting.participants.add(user)
        return meetings.count()
