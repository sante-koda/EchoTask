from django.contrib.auth import get_user_model
from django.db import transaction

from apps.meetings.models import Meeting, TranscriptSegment

from .models import Task, TaskActivity

User = get_user_model()


def create_tasks_from_ai_output(meeting_id: str, tasks_data: list[dict]) -> list[Task]:
    meeting = Meeting.objects.get(id=meeting_id)
    created_tasks = []

    with transaction.atomic():
        for item in tasks_data:
            segment = item.pop("_resolved_segment", None)
            if not segment:
                try:
                    segment = TranscriptSegment.objects.get(
                        id=item["transcript_segment_id"],
                        transcript__meeting=meeting,
                    )
                except TranscriptSegment.DoesNotExist:
                    continue

            assigned_user = None
            owner_id = item.pop("owner", None)
            if owner_id:
                try:
                    assigned_user = User.objects.get(id=owner_id)
                except User.DoesNotExist:
                    pass

            task = Task.objects.create(
                meeting=meeting,
                transcript_segment=segment,
                title=item["title"],
                description=item.get("description", ""),
                assigned_user=assigned_user,
                deadline=item.get("deadline", None),
                confidence_score=item["confidence"],
                status=Task.Status.TODO,
            )
            created_tasks.append(task)

    return created_tasks


def validate_task_data(data: dict) -> list[str]:
    errors = []
    if not data.get("title"):
        errors.append("Task title is required")
    if "confidence_score" in data:
        score = data["confidence_score"]
        if not isinstance(score, (int, float)) or score < 0 or score > 1:
            errors.append("confidence_score must be a float between 0.0 and 1.0")
    return errors


def assign_task_owner(task: Task, user_id: str, performed_by: User) -> Task:
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        raise ValueError(f"User {user_id} does not exist")

    old_value = str(task.assigned_user_id) if task.assigned_user_id else None
    task.assigned_user = user
    task.save(update_fields=["assigned_user"])

    log_activity(
        task=task,
        action="assignment_changed",
        old_value=old_value,
        new_value=str(user.id),
        performed_by=performed_by,
    )

    return task


def update_task_status(task: Task, new_status: str, performed_by: User) -> Task:
    if new_status not in dict(Task.Status.choices):
        raise ValueError(f"Invalid status: {new_status}")

    old_value = task.status
    task.status = new_status
    task.save(update_fields=["status"])

    log_activity(
        task=task,
        action="status_changed",
        old_value=old_value,
        new_value=new_status,
        performed_by=performed_by,
    )

    return task


def log_activity(
    task: Task,
    action: str,
    old_value: str | None,
    new_value: str | None,
    performed_by: User,
) -> TaskActivity:
    return TaskActivity.objects.create(
        task=task,
        action=action,
        old_value=old_value,
        new_value=new_value,
        performed_by=performed_by,
    )
