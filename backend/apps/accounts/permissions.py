from rest_framework.permissions import BasePermission

R = "role"


def role_permission(*roles):
    """Usage: permission_classes = [role_permission('super_admin', 'product_manager')]"""
    class _P(BasePermission):
        def has_permission(self, request, view):
            u = request.user
            return bool(u and u.is_authenticated and (u.role == "super_admin" or u.role in roles))
    return _P
