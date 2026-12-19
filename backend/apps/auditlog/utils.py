from .models import AuditLog


def get_client_ip(request):
    if not request:
        return None
    xff = request.META.get("HTTP_X_FORWARDED_FOR")
    if xff:
        return xff.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR")


def record_audit(request, action, target, detail=None):
    user = getattr(request, "user", None)
    actor = user if user and getattr(user, "is_authenticated", False) else None
    AuditLog.objects.create(
        actor=actor,
        action=action,
        target=str(target)[:120],
        detail=detail or {},
        ip=get_client_ip(request),
    )
