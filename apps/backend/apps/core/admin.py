from django.contrib import admin

from .models import AuditLog


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ("action", "resource_type", "resource_id", "user", "timestamp", "ip_address")
    list_filter = ("action", "resource_type", "timestamp")
    search_fields = ("action", "resource_type", "resource_id", "user__email")
    readonly_fields = ("user", "action", "resource_type", "resource_id", "timestamp", "ip_address")
