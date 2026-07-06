from celery import shared_task
from celery.utils.log import get_task_logger

logger = get_task_logger(__name__)


@shared_task
def verify_worker():
    logger.info("Celery worker is running and responding")
    return "ok"
