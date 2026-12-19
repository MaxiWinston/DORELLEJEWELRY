from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    CheckoutView,
    OrderViewSet,
    PaystackVerifyView,
    PaystackWebhookView,
    ReportsExportView,
    ReportsSummaryView,
    ShippingMethodViewSet,
)

router = DefaultRouter()
router.register("shipping-methods", ShippingMethodViewSet, basename="shipping-method")
router.register("orders", OrderViewSet, basename="order")

urlpatterns = [
    path("checkout/", CheckoutView.as_view(), name="checkout"),
    path("paystack/verify/", PaystackVerifyView.as_view(), name="paystack-verify"),
    path("paystack/webhook/", PaystackWebhookView.as_view(), name="paystack-webhook"),
    path("reports/summary/", ReportsSummaryView.as_view(), name="reports-summary"),
    path("reports/export/", ReportsExportView.as_view(), name="reports-export"),
    path("", include(router.urls)),
]
