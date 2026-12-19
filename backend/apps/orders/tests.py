from decimal import Decimal
from django.test import TestCase
from rest_framework.test import APIClient
from apps.accounts.models import User
from apps.catalog.models import Category, Product, StockMovement, Variant
from apps.orders.models import Order, ShippingMethod
from apps.promotions.models import DiscountCode


class MaisonOrderFlowTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.cat = Category.objects.create(name="Rings")
        self.product = Product.objects.create(
            name="Test Signet",
            sku="TST-001",
            description="Solid gold ring",
            category=self.cat,
            price=Decimal("1000.00"),
            is_published=True,
        )
        self.variant = Variant.objects.create(
            product=self.product,
            size="52",
            colour="Gold",
            sku="TST-001-52",
            stock=5,
        )
        self.shipping = ShippingMethod.objects.create(name="Standard", fee=Decimal("50.00"))
        self.promo = DiscountCode.objects.create(
            code="TEST10", kind=DiscountCode.Kind.PERCENT, value=Decimal("10.00"), min_purchase=Decimal("500.00")
        )
        self.admin = User.objects.create_superuser("admin@test.com", "StrongPass123!")
        self.customer = User.objects.create_user("cust@test.com", "StrongPass123!")

    def test_checkout_and_idempotent_verify(self):
        promo_res = self.client.post("/api/promotions/validate/", {"code": "TEST10", "subtotal": "1000.00"}, format="json")
        self.assertEqual(promo_res.status_code, 200)
        self.assertTrue(promo_res.data["valid"])
        self.assertEqual(Decimal(promo_res.data["discount_amount"]), Decimal("100.00"))

        res = self.client.post(
            "/api/orders/checkout/",
            {
                "email": "guest@test.com",
                "phone": "+233240000000",
                "ship_name": "Guest Buyer",
                "ship_line1": "1 Oxford St",
                "ship_city": "Kumasi",
                "shipping_method_id": self.shipping.id,
                "discount_code": "TEST10",
                "items": [{"variant_id": self.variant.id, "quantity": 2}],
            },
            format="json",
        )
        self.assertEqual(res.status_code, 201)
        self.assertEqual(Decimal(res.data["order"]["total"]), Decimal("1850.00"))  # 2000 - 200 + 50
        pay_ref = res.data["payment"]["reference"]

        v1 = self.client.post("/api/orders/paystack/verify/", {"payment_reference": pay_ref}, format="json")
        self.assertEqual(v1.status_code, 200)
        self.assertEqual(v1.data["order"]["status"], Order.Status.PAID)

        # Second verify must be idempotent and NOT decrement stock twice
        v2 = self.client.post("/api/orders/paystack/verify/", {"payment_reference": pay_ref}, format="json")
        self.assertEqual(v2.status_code, 200)

        self.variant.refresh_from_db()
        self.promo.refresh_from_db()
        self.assertEqual(self.variant.stock, 3)
        self.assertEqual(self.promo.times_used, 1)
        self.assertEqual(StockMovement.objects.filter(variant=self.variant, reason="order").count(), 1)

    def test_admin_permissions_and_exports(self):
        self.client.force_authenticate(user=self.customer)
        r_forbidden = self.client.get("/api/orders/reports/summary/")
        self.assertEqual(r_forbidden.status_code, 403)

        self.client.force_authenticate(user=self.admin)
        r_summary = self.client.get("/api/orders/reports/summary/")
        self.assertEqual(r_summary.status_code, 200)

        r_csv = self.client.get("/api/orders/reports/export/?type=csv")
        self.assertEqual(r_csv.status_code, 200)
        self.assertIn("text/csv", r_csv["Content-Type"])

        r_pdf = self.client.get("/api/orders/reports/export/?type=pdf")
        self.assertEqual(r_pdf.status_code, 200)
        self.assertIn("application/pdf", r_pdf["Content-Type"])
