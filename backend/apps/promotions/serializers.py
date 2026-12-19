from rest_framework import serializers
from .models import DiscountCode


class DiscountCodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = DiscountCode
        fields = [
            "id", "code", "kind", "value", "min_purchase",
            "usage_limit", "times_used", "starts_at", "expires_at", "is_active",
        ]
        read_only_fields = ["times_used"]

    def validate_code(self, value):
        return value.strip().upper()
