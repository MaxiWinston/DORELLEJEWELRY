from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    BannerViewSet,
    ContactView,
    NewsletterViewSet,
    SiteSettingsView,
    TestimonialViewSet,
)

router = DefaultRouter()
router.register("banners", BannerViewSet, basename="banner")
router.register("testimonials", TestimonialViewSet, basename="testimonial")
router.register("newsletter", NewsletterViewSet, basename="newsletter")

urlpatterns = [
    path("settings/", SiteSettingsView.as_view(), name="site-settings"),
    path("contact/", ContactView.as_view(), name="contact"),
    path("", include(router.urls)),
]
