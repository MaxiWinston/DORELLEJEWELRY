from decimal import Decimal
from rest_framework import status, viewsets
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import role_permission
from apps.auditlog.utils import record_audit
from .models import DiscountCode
from .serializers import DiscountCodeSerializer


class ValidateDiscountView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        code_raw = (request.data.get("code") or "").strip().upper()
        try:
            subtotal = Decimal(str(request.data.get("subtotal", "0")))
        except Exception:
            return Response({"detail": "Invalid subtotal."}, status=status.HTTP_400_BAD_REQUEST)
        if not code_raw:
            return Response({"valid": False, "message": "Enter a promo code."}, status=status.HTTP_400_BAD_REQUEST)
        promo = DiscountCode.objects.filter(code__iexact=code_raw).first()
        if not promo:
            return Response({"valid": False, "message": "Promo code not found."}, status=status.HTTP_404_NOT_FOUND)
        if not promo.is_valid_for(subtotal):
            msg = f"Minimum spend of GH₵{promo.min_purchase} required." if subtotal < promo.min_purchase else "Promo code is inactive or expired."
            return Response({"valid": False, "message": msg}, status=status.HTTP_400_BAD_REQUEST)
        off = promo.amount_off(subtotal)
        return Response({
            "valid": True,
            "code": promo.code,
            "kind": promo.kind,
            "value": str(promo.value),
            "discount_amount": str(off),
            "message": f"{promo.code} applied (-GH₵{off:.2f})",
        })


class DiscountCodeViewSet(viewsets.ModelViewSet):
    queryset = DiscountCode.objects.order_by("-id")
    serializer_class = DiscountCodeSerializer
    permission_classes = [role_permission("super_admin")]
    search_fields = ["code"]

    def perform_create(self, serializer):
        obj = serializer.save()
        record_audit(self.request, "promotion.create", f"DiscountCode#{obj.id}", {"code": obj.code})

    def perform_update(self, serializer):
        obj = serializer.save()
        record_audit(self.request, "promotion.update", f"DiscountCode#{obj.id}", {"code": obj.code})

    def perform_destroy(self, instance):
        record_audit(self.request, "promotion.delete", f"DiscountCode#{instance.id}", {"code": instance.code})
        instance.delete()
