from django.conf import settings
from django.core.mail import send_mail
from rest_framework import generics, parsers, status, viewsets
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import role_permission
from apps.auditlog.utils import record_audit
from .models import Banner, NewsletterSubscriber, SiteSettings, Testimonial
from .serializers import (
    BannerSerializer,
    NewsletterSubscriberSerializer,
    SiteSettingsSerializer,
    TestimonialSerializer,
)


def _is_cms_staff(user):
    return bool(user and user.is_authenticated and user.role in ("super_admin", "product_manager"))


class SiteSettingsView(generics.RetrieveUpdateAPIView):
    serializer_class = SiteSettingsSerializer

    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [AllowAny()]
        return [role_permission("super_admin", "product_manager")()]

    def get_object(self):
        obj, _ = SiteSettings.objects.get_or_create(id=1)
        return obj

    def perform_update(self, serializer):
        obj = serializer.save()
        record_audit(self.request, "cms.settings_update", f"SiteSettings#{obj.id}", {})


class BannerViewSet(viewsets.ModelViewSet):
    serializer_class = BannerSerializer
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]
    pagination_class = None

    def get_queryset(self):
        qs = Banner.objects.order_by("position", "id")
        if not (_is_cms_staff(self.request.user) and self.request.query_params.get("all") == "1"):
            qs = qs.filter(is_active=True)
        return qs

    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [AllowAny()]
        return [role_permission("super_admin", "product_manager")()]

    def perform_create(self, serializer):
        obj = serializer.save()
        record_audit(self.request, "banner.create", f"Banner#{obj.id}", {"headline": obj.headline})

    def perform_update(self, serializer):
        obj = serializer.save()
        record_audit(self.request, "banner.update", f"Banner#{obj.id}", {"headline": obj.headline})


class TestimonialViewSet(viewsets.ModelViewSet):
    serializer_class = TestimonialSerializer
    pagination_class = None

    def get_queryset(self):
        qs = Testimonial.objects.order_by("-id")
        if not (_is_cms_staff(self.request.user) and self.request.query_params.get("all") == "1"):
            qs = qs.filter(is_published=True)
        return qs

    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [AllowAny()]
        return [role_permission("super_admin", "product_manager")()]


class NewsletterViewSet(viewsets.ModelViewSet):
    queryset = NewsletterSubscriber.objects.order_by("-subscribed_at")
    serializer_class = NewsletterSubscriberSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [AllowAny()]
        return [role_permission("super_admin", "product_manager")()]

    def create(self, request, *args, **kwargs):
        email = (request.data.get("email") or "").strip().lower()
        if not email:
            return Response({"detail": "Email is required."}, status=status.HTTP_400_BAD_REQUEST)
        sub, created = NewsletterSubscriber.objects.get_or_create(email=email)
        return Response(
            {
                "subscribed": True,
                "created": created,
                "subscriber": NewsletterSubscriberSerializer(sub).data,
            },
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )


class ContactView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        name = (request.data.get("name") or "").strip()
        email = (request.data.get("email") or "").strip()
        message = (request.data.get("message") or "").strip()
        if not name or not email or not message:
            return Response({"detail": "Name, email, and message are required."}, status=status.HTTP_400_BAD_REQUEST)
        site = SiteSettings.objects.first()
        to_email = (site.contact_email if site and site.contact_email else settings.DEFAULT_FROM_EMAIL)
        send_mail(
            subject=f"DORÉLLE Concierge Inquiry from {name}",
            message=f"From: {name} <{email}>\n\n{message}",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[to_email],
            fail_silently=True,
        )
        return Response({"sent": True, "detail": "Your message has been received by our atelier team."})
