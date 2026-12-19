from django.contrib import admin
from .models import Order, OrderItem, OrderStatusEvent, Payment, ShippingMethod


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0


class OrderStatusEventInline(admin.TabularInline):
    model = OrderStatusEvent
    extra = 0


@admin.register(ShippingMethod)
class ShippingMethodAdmin(admin.ModelAdmin):
    list_display = ("name", "fee", "estimated_days", "is_active")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("reference", "email", "status", "total", "is_demo", "created_at")
    list_filter = ("status", "is_demo")
    search_fields = ("reference", "email", "ship_name")
    inlines = [OrderItemInline, OrderStatusEventInline]


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("reference", "order", "provider", "amount", "currency", "state", "created_at")
    list_filter = ("state", "provider")
