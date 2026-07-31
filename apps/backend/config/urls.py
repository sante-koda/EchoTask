from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView

from apps.users.urls import user_urlpatterns

from . import views

urlpatterns = [
    path("admin/", admin.site.urls),
    path("health", views.health, name="health"),
    path("api/auth/", include("apps.users.urls")),
    path("api/users/", include(user_urlpatterns)),
    path("api/meetings/", include("apps.meetings.urls")),
    path("api/meetings/", include("apps.insights.urls")),
    path("api/tasks/", include("apps.tasks.urls")),
    path("api/meetings/<uuid:meeting_id>/tasks/", include("apps.tasks.meeting_urls")),
    path("api/notifications/", include("apps.notifications.urls")),
    path("api/v1/", include("apps.settings.urls")),
    path("api/", include("apps.search.urls")),
    path("api/v1/", include("apps.integrations.urls")),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
