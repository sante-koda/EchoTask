import logging

from celery import shared_task
from django.contrib.auth import get_user_model

from apps.integrations.services.google.calendar import sync_calendar

logger = logging.getLogger(__name__)

User = get_user_model()


@shared_task(bind=True, max_retries=3)
def sync_google_calendar(self, user_id):
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        logger.error("sync_google_calendar: user %s not found", user_id)
        return

    try:
        count = sync_calendar(user)
        logger.info("sync_google_calendar: synced %d events for user %s", count, user_id)
    except PermissionError as e:
        logger.warning("sync_google_calendar: permission error for user %s: %s", user_id, e)
    except Exception as e:
        logger.exception("sync_google_calendar: failed for user %s", user_id)
        raise self.retry(exc=e, countdown=60)
