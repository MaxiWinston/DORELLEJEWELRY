from django.contrib import admin
from .models import DiscountCode


@admin.register(DiscountCode)
class DiscountCodeAdmin(admin.ModelAdmin):
    list_display = ("code", "kind", "value", "min_purchase", "times_used", "usage_limit", "is_active")
    search_fields = ("code",)
