from django.conf import settings
from django.core.mail import send_mail
from django.db.models import Count, DecimalField, Sum, Value
from django.db.models.functions import Coalesce
from rest_framework import generics, status, viewsets
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from apps.auditlog.utils import record_audit
from .models import Address, User
from .permissions import role_permission
from .serializers import (
    AddressSerializer,
    AdminUserSerializer,
    CustomTokenObtainPairSerializer,
    RegisterSerializer,
    UserSerializer,
)


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class RegisterView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": UserSerializer(user).data,
            },
            status=status.HTTP_201_CREATED,
        )


class MeView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


class PasswordResetView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = (request.data.get("email") or "").strip().lower()
        if not email:
            return Response({"detail": "Email is required."}, status=status.HTTP_400_BAD_REQUEST)
        user = User.objects.filter(email=email).first()
        if user:
            send_mail(
                subject="DORÉLLE Password Reset",
                message=f"Reset your DORÉLLE password at {settings.FRONTEND_URL}/reset-password?email={email}",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[email],
                fail_silently=True,
            )
        return Response({"detail": "If an account exists for this email, reset instructions have been sent."})


class AddressViewSet(viewsets.ModelViewSet):
    serializer_class = AddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user).order_by("-is_default", "-id")


class AdminUserViewSet(viewsets.ModelViewSet):
    serializer_class = AdminUserSerializer
    filterset_fields = ["role", "is_active"]
    search_fields = ["email", "first_name", "last_name", "phone"]
    ordering_fields = ["date_joined", "email"]

    def get_queryset(self):
        return User.objects.annotate(
            order_count=Count("orders", distinct=True),
            total_spent=Coalesce(
                Sum("orders__total"),
                Value(0, output_field=DecimalField(max_digits=12, decimal_places=2)),
            ),
        ).order_by("-date_joined")

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [role_permission("super_admin", "order_manager")()]
        return [role_permission("super_admin")()]

    def perform_update(self, serializer):
        user = serializer.save()
        record_audit(self.request, "user.update", f"User#{user.id}", {"role": user.role, "is_active": user.is_active})
