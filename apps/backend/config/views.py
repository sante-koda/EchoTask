import redis
from celery import current_app
from django.conf import settings
from django.db import connections
from django.db.utils import OperationalError
from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


@extend_schema(
    request=None,
    responses={200: OpenApiResponse(description="System health status")},
)
@api_view(["GET"])
@permission_classes([AllowAny])
def health(request):
    status = {"status": "ok", "version": "0.1.0"}

    try:
        with connections["default"].cursor() as cursor:
            cursor.execute("SELECT 1")
        status["database"] = "connected"
    except OperationalError:
        status["database"] = "disconnected"
        status["status"] = "error"

    try:
        r = redis.from_url(
            settings.CELERY_BROKER_URL or "redis://localhost:6379/0",
            socket_connect_timeout=2,
            socket_timeout=2,
        )
        r.ping()
        status["redis"] = "connected"
    except redis.RedisError:
        status["redis"] = "disconnected"
        status["status"] = "error"

    try:
        inspector = current_app.control.inspect(timeout=2)
        if inspector.ping():
            status["celery"] = "running"
        else:
            status["celery"] = "not responding"
            status["status"] = "error"
    except Exception:
        status["celery"] = "not responding"
        status["status"] = "error"

    return Response(status)
