from rest_framework import serializers
from .models import Order, OrderItem, OrderStatusEvent, Payment, ShippingMethod


class ShippingMethodSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShippingMethod
        fields = ["id", "name", "fee", "estimated_days", "is_active"]


class OrderItemSerializer(serializers.ModelSerializer):
    line_total = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = ["id", "variant", "product_name", "variant_label", "unit_price", "quantity", "line_total"]

    def get_line_total(self, obj):
        return str(obj.unit_price * obj.quantity)


class OrderStatusEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderStatusEvent
        fields = ["id", "status", "note", "created_at"]


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ["id", "provider", "reference", "channel", "amount", "currency", "state", "created_at"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    events = OrderStatusEventSerializer(many=True, read_only=True)
    payments = PaymentSerializer(many=True, read_only=True)
    shipping_method_name = serializers.CharField(source="shipping_method.name", read_only=True, default="")
    discount_code_text = serializers.CharField(source="discount_code.code", read_only=True, default="")

    class Meta:
        model = Order
        fields = [
            "id", "reference", "email", "phone", "status",
            "ship_name", "ship_line1", "ship_line2", "ship_city", "ship_region", "ship_country",
            "shipping_method", "shipping_method_name",
            "subtotal", "shipping_fee", "discount_total", "total",
            "discount_code_text", "is_demo", "tracking_number",
            "items", "events", "payments", "created_at", "updated_at",
        ]


class CheckoutItemInputSerializer(serializers.Serializer):
    variant_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, max_value=50)


class CheckoutInputSerializer(serializers.Serializer):
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=32)
    ship_name = serializers.CharField(max_length=120)
    ship_line1 = serializers.CharField(max_length=200)
    ship_line2 = serializers.CharField(max_length=200, required=False, allow_blank=True, default="")
    ship_city = serializers.CharField(max_length=100)
    ship_region = serializers.CharField(max_length=100, required=False, allow_blank=True, default="")
    ship_country = serializers.CharField(max_length=2, required=False, default="GH")
    shipping_method_id = serializers.IntegerField()
    discount_code = serializers.CharField(max_length=40, required=False, allow_blank=True, default="")
    items = CheckoutItemInputSerializer(many=True, min_length=1)
