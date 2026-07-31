import uuid

from django.test import TestCase

from apps.insights.models import (
    Decision,
    ExtractedTask,
    FollowUp,
    MeetingInsight,
    Question,
    Risk,
)


class DatabasePersistenceTest(TestCase):

    def setUp(self):
        from django.contrib.auth import get_user_model
        User = get_user_model()
        self.user = User.objects.create_user(
            email="test@example.com", password="testpass123", first_name="Test", last_name="User"
        )
        from apps.meetings.models import Meeting
        self.meeting = Meeting.objects.create(
            title="Test Meeting",
            created_by=self.user,
        )
        from apps.meetings.models import Transcript, TranscriptSegment
        self.transcript = Transcript.objects.create(
            meeting=self.meeting,
            status="completed",
            language="en",
        )
        self.segment = TranscriptSegment.objects.create(
            transcript=self.transcript,
            segment_index=0,
            start_time=0.0,
            end_time=10.0,
            text="Hello world",
            speaker_label="Alice",
            confidence=0.98,
        )

    def test_summary_saved(self):
        insight = MeetingInsight.objects.create(
            meeting=self.meeting,
            summary="Test summary",
            processing_status=MeetingInsight.ProcessingStatus.INSIGHTS_READY,
            model_used="Groq",
            prompt_version="2.0",
        )
        saved = MeetingInsight.objects.get(id=insight.id)
        self.assertEqual(saved.summary, "Test summary")
        self.assertEqual(saved.model_used, "Groq")

    def test_tasks_saved(self):
        task = ExtractedTask.objects.create(
            meeting=self.meeting,
            transcript_segment=self.segment,
            title="Test task",
            description="Do something",
            owner="Alice",
            deadline="tomorrow",
            confidence=0.9,
            status=ExtractedTask.Status.DRAFT,
        )
        saved = ExtractedTask.objects.get(id=task.id)
        self.assertEqual(saved.title, "Test task")
        self.assertEqual(saved.transcript_segment.id, self.segment.id)

    def test_decisions_saved(self):
        decision = Decision.objects.create(
            meeting=self.meeting,
            transcript_segment=self.segment,
            content="We decided to proceed",
            confidence=0.8,
        )
        saved = Decision.objects.get(id=decision.id)
        self.assertEqual(saved.content, "We decided to proceed")

    def test_risks_saved(self):
        risk = Risk.objects.create(
            meeting=self.meeting,
            transcript_segment=self.segment,
            description="Risk of delay",
            confidence=0.5,
        )
        saved = Risk.objects.get(id=risk.id)
        self.assertEqual(saved.description, "Risk of delay")

    def test_questions_saved(self):
        question = Question.objects.create(
            meeting=self.meeting,
            transcript_segment=self.segment,
            content="When is the deadline?",
            confidence=0.3,
        )
        saved = Question.objects.get(id=question.id)
        self.assertEqual(saved.content, "When is the deadline?")

    def test_follow_ups_saved(self):
        follow_up = FollowUp.objects.create(
            meeting=self.meeting,
            transcript_segment=self.segment,
            content="Follow up on action items",
            confidence=0.7,
        )
        saved = FollowUp.objects.get(id=follow_up.id)
        self.assertEqual(saved.content, "Follow up on action items")
