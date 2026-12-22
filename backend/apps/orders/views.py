import csv
import hashlib
import hmac
import io
import uuid
from datetime import timedelta
from decimal import Decimal
import requests
from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction
from django.db.models import Avg, Count, F, Sum
from django.db.models.functions import TruncDate
from django.http import HttpResponse
from django.utils import timezone
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from rest_framework import decorators, status, viewsets
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import role_permission
from apps.auditlog.utils import record_audit
from apps.catalog.models import Product, StockMovement, Variant
from apps.promotions.models import DiscountCode
from .models import Order, OrderItem, OrderStatusEvent, Payment, ShippingMethod
from .serializers import CheckoutInputSerializer, OrderSerializer, ShippingMethodSerializer


def _is_order_staff(user):
    return bool(user and user.is_authenticated and user.role in ("super_admin", "order_manager"))


def _is_demo_paystack_key():
    key = getattr(settings, "PAYSTACK_SECRET_KEY", "") or ""
    return not key or key == "sk_test_xxx"


@transaction.atomic
def confirm_payment_idempotent(payment_reference, raw_payload=None, channel="card"):
    payment = Payment.objects.select_for_update().select_related("order").filter(reference=payment_reference).first()
    if not payment:
        return None
    order = Order.objects.select_for_update().get(pk=payment.order_id)
    if payment.state == Payment.State.SUCCESS:
        return order

    for item in order.items.select_related("variant__product"):
        if item.variant_id:
            updated = Variant.objects.filter(id=item.variant_id, stock__gte=item.quantity).update(
                stock=F("stock") - item.quantity
            )
            if updated:
                StockMovement.objects.create(
                    variant_id=item.variant_id,
                    change=-item.quantity,
                    reason="order",
                    order_ref=order.reference,
                )
                Product.objects.filter(id=item.variant.product_id).update(
                    popularity=F("popularity") + item.quantity
                )

    payment.state = Payment.State.SUCCESS
    if channel:
        payment.channel = channel
    if raw_payload is not None:
        payment.raw_response = raw_payload
    payment.save()

    order.status = Order.Status.PAID
    order.save(update_fields=["status", "updated_at"])
    OrderStatusEvent.objects.create(order=order, status=Order.Status.PAID, note="Payment confirmed")

    if order.discount_code_id:
        DiscountCode.objects.filter(id=order.discount_code_id).update(times_used=F("times_used") + 1)

    send_mail(
        subject=f"DORÉLLE Order Confirmation — {order.reference}",
        message=(
            f"Thank you, {order.ship_name}.\n\n"
            f"Your DORÉLLE order {order.reference} (GH₵{order.total}) has been confirmed.\n"
            f"We will notify you when your jewellery is dispatched."
        ),
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[order.email],
        fail_silently=True,
    )
    return order


class ShippingMethodViewSet(viewsets.ModelViewSet):
    serializer_class = ShippingMethodSerializer
    pagination_class = None

    def get_queryset(self):
        qs = ShippingMethod.objects.order_by("fee", "id")
        if not (_is_order_staff(self.request.user) and self.request.query_params.get("all") == "1"):
            qs = qs.filter(is_active=True)
        return qs

    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [AllowAny()]
        return [role_permission("super_admin", "order_manager")()]


class CheckoutView(APIView):
    permission_classes = [AllowAny]

    @transaction.atomic
    def post(self, request):
        serializer = CheckoutInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        shipping = ShippingMethod.objects.filter(id=data["shipping_method_id"], is_active=True).first()
        if not shipping:
            return Response({"detail": "Selected shipping method is unavailable."}, status=status.HTTP_400_BAD_REQUEST)

        variant_ids = [item["variant_id"] for item in data["items"]]
        variants_map = {
            v.id: v
            for v in Variant.objects.select_for_update().select_related("product").filter(
                id__in=variant_ids, product__is_published=True
            )
        }

        subtotal = Decimal("0.00")
        order_items = []
        for item in data["items"]:
            variant = variants_map.get(item["variant_id"])
            if not variant:
                return Response(
                    {"detail": f"Product variant #{item['variant_id']} is no longer available."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if variant.stock < item["quantity"]:
                return Response(
                    {"detail": f"Insufficient stock for {variant.product.name} ({variant.sku}). Available: {variant.stock}."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            unit_price = variant.price_override or variant.product.effective_price
            subtotal += unit_price * item["quantity"]
            label = " / ".join(p for p in [variant.size, variant.colour] if p) or variant.sku
            order_items.append((variant, variant.product.name, label, unit_price, item["quantity"]))

        discount_obj = None
        discount_total = Decimal("0.00")
        code_raw = data.get("discount_code", "").strip().upper()
        if code_raw:
            discount_obj = DiscountCode.objects.filter(code__iexact=code_raw).first()
            if not discount_obj or not discount_obj.is_valid_for(subtotal):
                return Response({"detail": "Discount code is invalid or ineligible."}, status=status.HTTP_400_BAD_REQUEST)
            discount_total = discount_obj.amount_off(subtotal)

        shipping_fee = shipping.fee
        total = max(Decimal("0.00"), subtotal - discount_total + shipping_fee)

        order = Order.objects.create(
            user=request.user if request.user.is_authenticated else None,
            email=data["email"].strip().lower(),
            phone=data["phone"].strip(),
            ship_name=data["ship_name"].strip(),
            ship_line1=data["ship_line1"].strip(),
            ship_line2=data.get("ship_line2", "").strip(),
            ship_city=data["ship_city"].strip(),
            ship_region=data.get("ship_region", "").strip(),
            ship_country=(data.get("ship_country") or "GH").upper(),
            shipping_method=shipping,
            subtotal=subtotal,
            shipping_fee=shipping_fee,
            discount_total=discount_total,
            total=total,
            discount_code=discount_obj,
        )

        for variant, product_name, label, unit_price, quantity in order_items:
            OrderItem.objects.create(
                order=order,
                variant=variant,
                product_name=product_name,
                variant_label=label,
                unit_price=unit_price,
                quantity=quantity,
            )

        OrderStatusEvent.objects.create(order=order, status=Order.Status.PENDING, note="Order created")

        pay_ref = f"PAY-{order.reference}-{uuid.uuid4().hex[:6].upper()}"
        payment = Payment.objects.create(order=order, reference=pay_ref, amount=total, currency="GHS")

        origin = (request.headers.get("Origin") or "").rstrip("/")
        if origin.startswith("https://") and origin.endswith(".trycloudflare.com"):
            frontend_base = origin
        else:
            frontend_base = settings.FRONTEND_URL.rstrip("/")
        confirmation_url = (
            f"{frontend_base}/checkout/confirmation?reference={order.reference}&payment_ref={payment.reference}"
        )

        if _is_demo_paystack_key():
            return Response(
                {
                    "order": OrderSerializer(order).data,
                    "payment": {
                        "reference": payment.reference,
                        "amount_kobo": int(total * 100),
                        "currency": "GHS",
                        "demo_mode": True,
                        "authorization_url": confirmation_url,
                    },
                },
                status=status.HTTP_201_CREATED,
            )

        resp = requests.post(
            "https://api.paystack.co/transaction/initialize",
            headers={"Authorization": f"Bearer {settings.PAYSTACK_SECRET_KEY}"},
            json={
                "email": order.email,
                "amount": int(total * 100),
                "currency": "GHS",
                "reference": payment.reference,
                "callback_url": confirmation_url,
            },
            timeout=15,
        )
        payload = resp.json()
        if not resp.ok or not payload.get("status"):
            payment.state = Payment.State.FAILED
            payment.raw_response = payload
            payment.save()
            return Response(
                {"detail": payload.get("message", "Unable to initialize Paystack payment.")},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        payment.raw_response = payload
        payment.save(update_fields=["raw_response"])
        return Response(
            {
                "order": OrderSerializer(order).data,
                "payment": {
                    "reference": payment.reference,
                    "amount_kobo": int(total * 100),
                    "currency": "GHS",
                    "demo_mode": False,
                    "authorization_url": payload["data"]["authorization_url"],
                },
            },
            status=status.HTTP_201_CREATED,
        )


class PaystackVerifyView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        payment_ref = (request.data.get("payment_reference") or "").strip()
        channel = (request.data.get("channel") or "card").strip()
        if not payment_ref:
            return Response({"detail": "payment_reference is required."}, status=status.HTTP_400_BAD_REQUEST)

        payment = Payment.objects.filter(reference=payment_ref).first()
        if not payment:
            return Response({"detail": "Payment record not found."}, status=status.HTTP_404_NOT_FOUND)

        if _is_demo_paystack_key():
            order = confirm_payment_idempotent(payment_ref, {"demo": True, "status": "success"}, channel=channel)
            return Response({"verified": True, "order": OrderSerializer(order).data})

        resp = requests.get(
            f"https://api.paystack.co/transaction/verify/{payment_ref}",
            headers={"Authorization": f"Bearer {settings.PAYSTACK_SECRET_KEY}"},
            timeout=15,
        )
        payload = resp.json()
        if not resp.ok or payload.get("data", {}).get("status") != "success":
            return Response({"verified": False, "detail": "Payment not verified."}, status=status.HTTP_400_BAD_REQUEST)

        paid_channel = payload["data"].get("channel", channel)
        order = confirm_payment_idempotent(payment_ref, payload, channel=paid_channel)
        return Response({"verified": True, "order": OrderSerializer(order).data})


class PaystackWebhookView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        signature = request.META.get("HTTP_X_PAYSTACK_SIGNATURE", "")
        secret = (settings.PAYSTACK_SECRET_KEY or "").encode("utf-8")
        expected = hmac.new(secret, request.body, hashlib.sha512).hexdigest()
        if not hmac.compare_digest(signature, expected):
            return Response(status=status.HTTP_401_UNAUTHORIZED)

        event = request.data.get("event")
        data = request.data.get("data") or {}
        if event == "charge.success" and data.get("reference"):
            confirm_payment_idempotent(data["reference"], request.data, channel=data.get("channel", "card"))
        return Response({"received": True})


class OrderViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = OrderSerializer
    filterset_fields = ["status", "is_demo"]
    search_fields = ["reference", "email", "ship_name", "phone"]
    ordering_fields = ["created_at", "total", "status"]

    def get_queryset(self):
        qs = Order.objects.select_related("shipping_method", "discount_code").prefetch_related(
            "items", "events", "payments"
        )
        user = self.request.user
        if _is_order_staff(user):
            return qs
        if user and user.is_authenticated:
            return qs.filter(user=user)
        return qs.none()

    def get_permissions(self):
        if self.action == "lookup":
            return [AllowAny()]
        if self.action == "update_status":
            return [role_permission("super_admin", "order_manager")()]
        return [IsAuthenticated()]

    @decorators.action(detail=False, methods=["get"], permission_classes=[AllowAny])
    def lookup(self, request):
        ref = (request.query_params.get("reference") or "").strip().upper()
        email = (request.query_params.get("email") or "").strip().lower()
        if not ref:
            return Response({"detail": "Order reference is required."}, status=status.HTTP_400_BAD_REQUEST)
        qs = Order.objects.select_related("shipping_method", "discount_code").prefetch_related("items", "events", "payments")
        order = qs.filter(reference=ref).first()
        if not order:
            return Response({"detail": "Order not found."}, status=status.HTTP_404_NOT_FOUND)
        if not _is_order_staff(request.user):
            if request.user.is_authenticated and order.user_id == request.user.id:
                pass
            elif email and order.email.lower() == email:
                pass
            elif _is_demo_paystack_key() and order.payments.filter(state=Payment.State.SUCCESS).exists():
                pass
            else:
                return Response({"detail": "Provide matching order email to view details."}, status=status.HTTP_403_FORBIDDEN)
        return Response(OrderSerializer(order).data)

    @decorators.action(detail=True, methods=["post"], url_path="update-status")
    @transaction.atomic
    def update_status(self, request, pk=None):
        order = Order.objects.select_for_update().get(pk=pk)
        new_status = request.data.get("status")
        note = (request.data.get("note") or "")[:200]
        tracking_number = request.data.get("tracking_number")

        valid_statuses = {choice[0] for choice in Order.Status.choices}
        if new_status not in valid_statuses:
            return Response({"detail": "Invalid status."}, status=status.HTTP_400_BAD_REQUEST)

        old_status = order.status
        restock_from = {Order.Status.PAID, Order.Status.PROCESSING, Order.Status.SHIPPED}
        restock_to = {Order.Status.CANCELLED, Order.Status.REFUNDED}
        if old_status in restock_from and new_status in restock_to:
            for item in order.items.all():
                if item.variant_id:
                    Variant.objects.filter(id=item.variant_id).update(stock=F("stock") + item.quantity)
                    StockMovement.objects.create(
                        variant_id=item.variant_id,
                        change=item.quantity,
                        reason="cancel",
                        order_ref=order.reference,
                    )

        order.status = new_status
        if tracking_number is not None:
            order.tracking_number = tracking_number.strip()
        order.save()
        OrderStatusEvent.objects.create(order=order, status=new_status, note=note or f"Updated to {new_status}")
        record_audit(
            request,
            "order.status_change",
            f"Order#{order.reference}",
            {"from": old_status, "to": new_status, "tracking_number": order.tracking_number},
        )
        send_mail(
            subject=f"DORÉLLE Order {order.reference} — Status Update",
            message=f"Your order {order.reference} status is now: {order.get_status_display()}.\n{note}",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[order.email],
            fail_silently=True,
        )
        return Response(OrderSerializer(order).data)


class ReportsSummaryView(APIView):
    permission_classes = [role_permission("super_admin", "order_manager")]

    def get(self, request):
        days = int(request.query_params.get("days", 30))
        since = timezone.now() - timedelta(days=days)
        paid_statuses = [
            Order.Status.PAID,
            Order.Status.PROCESSING,
            Order.Status.SHIPPED,
            Order.Status.DELIVERED,
        ]
        paid_orders = Order.objects.filter(status__in=paid_statuses, is_demo=False)
        totals = paid_orders.aggregate(
            total_revenue=Sum("total"),
            order_count=Count("id"),
            avg_order_value=Avg("total"),
        )
        daily = list(
            paid_orders.filter(created_at__gte=since)
            .annotate(date=TruncDate("created_at"))
            .values("date")
            .annotate(revenue=Sum("total"), orders=Count("id"))
            .order_by("date")
        )
        top_products = list(
            OrderItem.objects.filter(order__status__in=paid_statuses, order__is_demo=False)
            .values("product_name")
            .annotate(units=Sum("quantity"))
            .order_by("-units")[:5]
        )
        low_stock_count = Variant.objects.filter(stock__lte=F("low_stock_threshold"), product__is_demo=False).count()
        pending_count = Order.objects.filter(status=Order.Status.PENDING, is_demo=False).count()
        return Response(
            {
                "total_revenue": str(totals["total_revenue"] or Decimal("0.00")),
                "order_count": totals["order_count"] or 0,
                "avg_order_value": str((totals["avg_order_value"] or Decimal("0.00")).quantize(Decimal("0.01"))),
                "pending_orders": pending_count,
                "low_stock_variants": low_stock_count,
                "daily_sales": [
                    {"date": str(row["date"]), "revenue": float(row["revenue"] or 0), "orders": row["orders"]}
                    for row in daily
                ],
                "top_products": top_products,
            }
        )


class ReportsExportView(APIView):
    permission_classes = [role_permission("super_admin", "order_manager")]

    def get(self, request):
        fmt = request.query_params.get("type", "csv").lower()
        orders = Order.objects.filter(is_demo=False).order_by("-created_at")[:200]
        if fmt == "pdf":
            buf = io.BytesIO()
            c = canvas.Canvas(buf, pagesize=A4)
            width, height = A4
            y = height - 50
            c.setFont("Helvetica-Bold", 16)
            c.drawString(40, y, "DORÉLLE — Sales & Orders Report")
            y -= 28
            c.setFont("Helvetica", 9)
            c.drawString(40, y, "Reference | Date | Customer | Status | Total (GHS)")
            y -= 16
            c.line(40, y, width - 40, y)
            y -= 16
            for order in orders:
                if y < 60:
                    c.showPage()
                    y = height - 50
                    c.setFont("Helvetica", 9)
                line = f"{order.reference} | {order.created_at:%Y-%m-%d} | {order.email[:28]} | {order.status} | GH₵{order.total}"
                c.drawString(40, y, line)
                y -= 15
            c.save()
            buf.seek(0)
            resp = HttpResponse(buf.getvalue(), content_type="application/pdf")
            resp["Content-Disposition"] = 'attachment; filename="dorelle-orders-report.pdf"'
            return resp

        resp = HttpResponse(content_type="text/csv")
        resp["Content-Disposition"] = 'attachment; filename="dorelle-orders-report.csv"'
        writer = csv.writer(resp)
        writer.writerow(["Reference", "Created", "Customer Email", "Name", "Status", "Subtotal", "Shipping", "Discount", "Total", "Demo"])
        for o in orders:
            writer.writerow([
                o.reference, o.created_at.isoformat(), o.email, o.ship_name,
                o.status, o.subtotal, o.shipping_fee, o.discount_total, o.total, o.is_demo,
            ])
        return resp
