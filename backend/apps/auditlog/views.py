from rest_framework import viewsets
from apps.accounts.permissions import role_permission
from .models import AuditLog
from .serializers import AuditLogSerializer


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.select_related("actor").all()
    serializer_class = AuditLogSerializer
    permission_classes = [role_permission("super_admin")]
    filterset_fields = ["action"]
    search_fields = ["action", "target", "actor__email"]
    ordering_fields = ["created_at", "action"]
