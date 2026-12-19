from django.contrib import admin
from .models import AuditLog


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ("created_at", "actor", "action", "target", "ip")
    list_filter = ("action",)
    search_fields = ("target", "actor__email", "action")
    readonly_fields = ("actor", "action", "target", "detail", "ip", "created_at")
