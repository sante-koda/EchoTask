import logging
from typing import Optional

from django.conf import settings
from django.core.mail import send_mail

logger = logging.getLogger(__name__)


def render_task_email_html(task, meeting, recipient_name: str) -> str:
    frontend_url = settings.FRONTEND_URL
    meeting_link = f"{frontend_url}/app/meetings/{meeting.id}"

    return f"""<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a2e; margin: 0; padding: 0; background-color: #f5f5f5; }}
    .container {{ max-width: 560px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }}
    .header {{ background: linear-gradient(135deg, #2F6BFF, #4C8DFF); padding: 32px; text-align: center; }}
    .header h1 {{ color: #ffffff; margin: 0; font-size: 22px; }}
    .body {{ padding: 32px; }}
    .task {{ background: #f8f9ff; border-left: 3px solid #2F6BFF; padding: 16px; border-radius: 6px; margin: 16px 0; }}
    .task h3 {{ margin: 0 0 8px 0; color: #1a1a2e; font-size: 16px; }}
    .task p {{ margin: 0; color: #4b5563; font-size: 14px; }}
    .meta {{ color: #6b7280; font-size: 13px; margin-top: 16px; }}
    .btn {{ display: inline-block; padding: 12px 24px; background: #2F6BFF; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 14px; font-weight: 600; margin-top: 16px; }}
    .footer {{ text-align: center; padding: 24px 32px; border-top: 1px solid #e5e7eb; color: #9ca3af; font-size: 12px; }}
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Task Assigned to You</h1>
    </div>
    <div class="body">
      <p>Hi {recipient_name},</p>
      <p>A task has been assigned to you from the meeting <strong>"{meeting.title}"</strong>.</p>
      <div class="task">
        <h3>{task.title}</h3>
        <p>{task.description}</p>
      </div>
      <div class="meta">
        <p>Meeting: {meeting.title}</p>
      </div>
      <a href="{meeting_link}" class="btn">View in EchoTask</a>
    </div>
    <div class="footer">
      <p>Sent by EchoTask</p>
    </div>
  </div>
</body>
</html>"""


def send_task_assignment_email(task, meeting) -> bool:
    from apps.insights.models import ExtractedTask

    recipient_email = task.assignee_email or resolve_owner_email(task.owner)
    if not recipient_email:
        logger.warning("No recipient email for task '%s' (owner=%s)", task.title, task.owner)
        return False

    return _send_email(task, meeting, recipient_email)


def send_task_assignment_email_to(task, meeting, recipient_email: str, recipient_name: str) -> bool:
    from apps.insights.models import ExtractedTask

    return _send_email(task, meeting, recipient_email, override_name=recipient_name)


def _send_email(task, meeting, recipient_email: str, override_name: Optional[str] = None) -> bool:
    from apps.insights.models import ExtractedTask

    if not settings.EMAIL_HOST:
        logger.warning("EMAIL_HOST not configured, skipping email")
        return False

    recipient_name = override_name or task.owner or "there"
    subject = f"Task Assigned: {task.title}"
    html = render_task_email_html(task, meeting, recipient_name)

    try:
        sent = send_mail(
            subject=subject,
            message=f"Task Assigned: {task.title}",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[recipient_email],
            html_message=html,
            fail_silently=False,
        )
        if sent:
            logger.info(
                "Task assignment email sent to %s for task '%s'",
                recipient_email, task.title,
            )
            _add_assignee_as_participant(recipient_email, meeting)
            _update_email_status(task, ExtractedTask.EmailStatus.SENT)
            return True
        logger.warning("Email backend returned 0 for task '%s'", task.title)
        return False
    except Exception as exc:
        logger.error("Failed to send task assignment email to %s: %s", recipient_email, exc)
        _update_email_status(task, ExtractedTask.EmailStatus.FAILED)
        return False


def _add_assignee_as_participant(recipient_email: str, meeting) -> None:
    from apps.meetings.services import MeetingService
    from apps.users.models import User

    try:
        user = User.objects.filter(email__iexact=recipient_email).first()
        if not user:
            logger.info("Assignee %s has no account yet; will add on registration", recipient_email)
            return
        count = MeetingService.add_assignee_to_meetings(user)
        logger.info("Added assignee %s as participant to %d meeting(s)", recipient_email, count)
    except Exception as exc:
        logger.warning("Failed to add assignee %s as participant: %s", recipient_email, exc)


def _update_email_status(task, status):
    try:
        task.email_status = status
        task.save(update_fields=["email_status"])
    except Exception as exc:
        logger.warning("Failed to update email_status for task %s: %s", task.id, exc)


def resolve_owner_email(owner_name: str) -> Optional[str]:
    from apps.users.models import User

    if "@" in owner_name:
        return owner_name

    user = User.objects.filter(first_name__iexact=owner_name).first()
    if user:
        return user.email

    user = User.objects.filter(
        first_name__iexact=owner_name.split()[0],
        last_name__iexact=" ".join(owner_name.split()[1:]),
    ).first()
    if user:
        return user.email

    logger.info("Could not resolve email for owner '%s'", owner_name)
    return None
