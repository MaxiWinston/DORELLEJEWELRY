import io
from datetime import timedelta
from decimal import Decimal
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps
from django.conf import settings
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone
from apps.accounts.models import Address, User
from apps.auditlog.models import AuditLog
from apps.catalog.models import Category, Collection, Material, Product, ProductImage, StockMovement, Variant
from apps.cms.models import Banner, SiteSettings, Testimonial
from apps.orders.models import Order, OrderItem, OrderStatusEvent, Payment, ShippingMethod
from apps.promotions.models import DiscountCode


ROOT_DIR = Path(settings.BASE_DIR).parent

REAL_PHOTOS = {
    "signature": ROOT_DIR / "image.png",
    "teardrop": ROOT_DIR / "image copy.png",
    "pearls": ROOT_DIR / "image copy 2.png",
    "fine": ROOT_DIR / "image copy 3.png",
    "bridal": ROOT_DIR / "image copy 4.png",
    "bracelets": ROOT_DIR / "image copy 5.png",
    "teardrop_diamond": ROOT_DIR / "image copy 6.png",
    "infinity_pendant": ROOT_DIR / "image copy 7.png",
    "floral_pendant": ROOT_DIR / "image copy 8.png",
    "clover_necklace": ROOT_DIR / "image copy 9.png",
    "nail_cuff_gold": ROOT_DIR / "image copy 10.png",
    "nail_cuff_editorial": ROOT_DIR / "image copy 11.png",
    "pave_nail_cuff": ROOT_DIR / "image copy 12.png",
    "architectural_cuff": ROOT_DIR / "image copy 13.png",
}


def _make_fallback_image(filename, bg="#F5F0E8", accent="#C59B5F", size=(900, 1100)):
    img = Image.new("RGB", size, bg)
    draw = ImageDraw.Draw(img)
    w, h = size
    cx, cy = w // 2, h // 2
    draw.ellipse([cx - 160, cy - 160, cx + 160, cy + 160], outline=accent, width=14)
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=88)
    return ContentFile(buf.getvalue(), name=filename)


def _load_real_photo(key, out_name, max_dim=1200):
    src = REAL_PHOTOS.get(key)
    if not src or not src.exists():
        return _make_fallback_image(out_name)
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        im.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, format="JPEG", quality=88, optimize=True)
        return ContentFile(buf.getvalue(), name=out_name)


class Command(BaseCommand):
    help = "Seed DORÉLLE demo luxury jewellery catalog, real photography, CMS content, shipping, promos, and sample orders."

    @transaction.atomic
    def handle(self, *args, **options):
        admin_user, created = User.objects.update_or_create(
            email="admin@maison.example",
            defaults={
                "first_name": "Adwoa Oppong",
                "last_name": "Dwumah",
                "phone": "+233200000001",
                "role": User.Role.SUPER_ADMIN,
                "is_staff": True,
                "is_superuser": True,
            },
        )
        if created:
            admin_user.set_password("MaisonAdmin123!")
            admin_user.save()

        customer, cust_created = User.objects.get_or_create(
            email="ava@maison.example",
            defaults={
                "first_name": "Ama",
                "last_name": "Osei",
                "phone": "+233244112233",
                "role": User.Role.CUSTOMER,
            },
        )
        if cust_created:
            customer.set_password("MaisonCustomer123!")
            customer.save()

        Address.objects.update_or_create(
            user=customer,
            label="Home",
            defaults={
                "full_name": "Ama Osei",
                "phone": "+233244112233",
                "line1": "18 Ahodwo Avenue",
                "line2": "Ahodwo",
                "city": "Kumasi",
                "region": "Ashanti",
                "country": "GH",
                "is_default": True,
            },
        )

        settings_obj, _ = SiteSettings.objects.get_or_create(id=1)
        settings_obj.announcement_text = "Online-only fine jewellery from Kumasi — insured delivery across Kumasi & nationwide Ghana"
        settings_obj.announcement_active = True
        settings_obj.about_title = "Fine Jewellery from Kumasi, Exclusively Online"
        settings_obj.about_body = (
            "Founded by Adwoa Oppong Dwumah, DORÉLLE is an online-only fine jewellery house based in Kumasi, Ghana. "
            "Every ring, pendant, and cuff is finished in warm gold or sterling silver and dispatched nationwide in insured presentation packaging."
        )
        settings_obj.contact_email = "atelier@dorelle.example"
        settings_obj.contact_phone = "+233 30 255 0190"
        settings_obj.contact_address = "Kumasi, Ashanti Region, Ghana (Online Only)"
        settings_obj.instagram_url = "https://instagram.com/dorelleatelier"
        settings_obj.facebook_url = "https://facebook.com/dorelleatelier"
        settings_obj.tiktok_url = "https://tiktok.com/@dorelleatelier"
        settings_obj.save()

        Banner.objects.all().delete()
        b1 = Banner(
            slot=Banner.Slot.HERO,
            headline="Quiet Radiance in Warm Gold",
            subtext="Online-only heirloom rings, sculptural cuffs, and freshwater pearls dispatched from Kumasi.",
            cta_label="Explore the Collection",
            cta_url="/shop",
            is_active=True,
            position=1,
        )
        b1.image.save("hero-fine-gold.jpg", _load_real_photo("fine", "hero-fine-gold.jpg", max_dim=1440), save=True)
        b2 = Banner(
            slot=Banner.Slot.CAMPAIGN,
            headline="The Bridal & Heirloom Edit",
            subtext="Bespoke solitaires and pavé bands crafted to order.",
            cta_label="View Bridal",
            cta_url="/collections/bridal-heirloom",
            is_active=True,
            position=2,
        )
        b2.image.save("campaign-bridal.jpg", _load_real_photo("bridal", "campaign-bridal.jpg", max_dim=1440), save=True)

        categories = {}
        for pos, (name, photo_key) in enumerate([
            ("Rings", "bridal"),
            ("Necklaces", "teardrop_diamond"),
            ("Bracelets", "nail_cuff_gold"),
            ("Earrings", "pearls"),
        ], start=1):
            cat, _ = Category.objects.get_or_create(name=name, defaults={"position": pos, "is_visible": True})
            cat.image.save(f"cat-{cat.slug}.jpg", _load_real_photo(photo_key, f"cat-{cat.slug}.jpg", max_dim=900), save=True)
            categories[name] = cat

        collections = {}
        for pos, (name, desc, photo_key) in enumerate([
            ("Signature Gold", "Architectural silhouettes finished in warm yellow and rose gold.", "architectural_cuff"),
            ("Bridal & Heirloom", "Luminous lab-grown diamond solitaires and eternity bands.", "bridal"),
            ("Sculptural Pearls", "Hand-matched freshwater pearls and mother-of-pearl talismans.", "clover_necklace"),
            ("Everyday Fine", "Weightless chains, pendants, and stacking bands meant for daily wear.", "bracelets"),
        ], start=1):
            col, _ = Collection.objects.update_or_create(
                name=name,
                defaults={"description": desc, "position": pos, "is_visible": True},
            )
            col.image.save(f"col-{col.slug}.jpg", _load_real_photo(photo_key, f"col-{col.slug}.jpg", max_dim=900), save=True)
            collections[name] = col

        for old_name, new_name in [("18k Yellow Gold", "Yellow Gold"), ("18k Rose Gold", "Rose Gold")]:
            old_mat = Material.objects.filter(name=old_name).first()
            if old_mat and not Material.objects.filter(name=new_name).exists():
                old_mat.name = new_name
                old_mat.save(update_fields=["name"])
        Material.objects.filter(name__in=["18k Yellow Gold", "18k Rose Gold"]).delete()

        materials = {}
        for m_name in ["Yellow Gold", "Rose Gold", "Sterling Silver", "Freshwater Pearl", "Lab-Grown Diamond"]:
            mat, _ = Material.objects.get_or_create(name=m_name)
            materials[m_name] = mat

        products_spec = [
            {
                "name": "Solenne Stacking Bands",
                "sku": "MS-RNG-001",
                "category": "Rings",
                "collections": ["Signature Gold", "Everyday Fine"],
                "materials": ["Yellow Gold"],
                "price": Decimal("2450.00"),
                "sale_price": None,
                "featured": True,
                "popularity": 96,
                "photos": ["fine", "architectural_cuff"],
                "desc": "An everyday triad of hand-burnished yellow gold bands with softly domed and twisted profiles.",
                "variants": [
                    ("Size 52", "Yellow Gold", "MS-RNG-001-52", 8),
                    ("Size 54", "Yellow Gold", "MS-RNG-001-54", 5),
                    ("Size 56", "Yellow Gold", "MS-RNG-001-56", 2),
                ],
            },
            {
                "name": "Aurelia Solitaire Ring",
                "sku": "MS-RNG-002",
                "category": "Rings",
                "collections": ["Bridal & Heirloom", "Signature Gold"],
                "materials": ["Yellow Gold", "Lab-Grown Diamond"],
                "price": Decimal("6800.00"),
                "sale_price": Decimal("6200.00"),
                "featured": True,
                "popularity": 88,
                "photos": ["bridal", "fine"],
                "desc": "Cathedral-set oval lab-grown diamond held in four tapered gold claws beside pavé eternity bands.",
                "variants": [
                    ("Size 50", "Yellow Gold", "MS-RNG-002-50", 4),
                    ("Size 52", "Rose Gold", "MS-RNG-002-52R", 3),
                ],
            },
            {
                "name": "Lumière Diamond Drop Pendant",
                "sku": "MS-NCK-001",
                "category": "Necklaces",
                "collections": ["Signature Gold", "Bridal & Heirloom"],
                "materials": ["Yellow Gold", "Lab-Grown Diamond"],
                "price": Decimal("2850.00"),
                "sale_price": None,
                "featured": True,
                "popularity": 94,
                "photos": ["teardrop_diamond", "teardrop"],
                "desc": "Open teardrop gold pendant cradling a brilliant-cut solitaire diamond on a fine cable chain.",
                "variants": [
                    ("45cm", "Yellow Gold", "MS-NCK-001-45", 10),
                    ("50cm", "Yellow Gold", "MS-NCK-001-50", 6),
                ],
            },
            {
                "name": "Infini Sculpted Pendant",
                "sku": "MS-NCK-002",
                "category": "Necklaces",
                "collections": ["Everyday Fine", "Signature Gold"],
                "materials": ["Yellow Gold", "Lab-Grown Diamond"],
                "price": Decimal("2350.00"),
                "sale_price": Decimal("2090.00"),
                "featured": False,
                "popularity": 82,
                "photos": ["infinity_pendant", "teardrop_diamond"],
                "desc": "Fluid infinity ribbon forged in warm gold centered by an oval bezel-set diamond.",
                "variants": [
                    ("42cm", "Yellow Gold", "MS-NCK-002-42", 7),
                ],
            },
            {
                "name": "Fleur Diamond Petal Necklace",
                "sku": "MS-NCK-003",
                "category": "Necklaces",
                "collections": ["Everyday Fine", "Bridal & Heirloom"],
                "materials": ["Yellow Gold", "Lab-Grown Diamond"],
                "price": Decimal("2150.00"),
                "sale_price": None,
                "featured": True,
                "popularity": 87,
                "photos": ["floral_pendant", "clover_necklace"],
                "desc": "Openwork five-petal gold bloom with a central bezel-set diamond on an everyday fine chain.",
                "variants": [
                    ("42cm", "Yellow Gold", "MS-NCK-003-42", 9),
                    ("45cm", "Yellow Gold", "MS-NCK-003-45", 5),
                ],
            },
            {
                "name": "Trèfle Mother-of-Pearl Necklace",
                "sku": "MS-NCK-004",
                "category": "Necklaces",
                "collections": ["Sculptural Pearls", "Everyday Fine"],
                "materials": ["Yellow Gold", "Freshwater Pearl"],
                "price": Decimal("2680.00"),
                "sale_price": None,
                "featured": True,
                "popularity": 91,
                "photos": ["clover_necklace", "floral_pendant"],
                "desc": "Luminous mother-of-pearl quatrefoil framed in hand-beaded gold milgrain.",
                "variants": [
                    ("42cm", "Gold / Mother-of-Pearl", "MS-NCK-004-42", 6),
                ],
            },
            {
                "name": "Céleste Architectural Cuff",
                "sku": "MS-BRC-001",
                "category": "Bracelets",
                "collections": ["Signature Gold"],
                "materials": ["Yellow Gold"],
                "price": Decimal("4600.00"),
                "sale_price": None,
                "featured": True,
                "popularity": 89,
                "photos": ["architectural_cuff", "nail_cuff_gold"],
                "desc": "Sculpted wide-band gold cuff engineered for balanced architectural poise.",
                "variants": [
                    ("Small", "Yellow Gold", "MS-BRC-001-S", 5),
                    ("Medium", "Yellow Gold", "MS-BRC-001-M", 6),
                ],
            },
            {
                "name": "Souverain Pavé Torque Cuff",
                "sku": "MS-BRC-002",
                "category": "Bracelets",
                "collections": ["Bridal & Heirloom", "Signature Gold"],
                "materials": ["Yellow Gold", "Lab-Grown Diamond"],
                "price": Decimal("5900.00"),
                "sale_price": None,
                "featured": True,
                "popularity": 93,
                "photos": ["pave_nail_cuff", "nail_cuff_editorial"],
                "desc": "Wraparound gold torque bangle accented with micro-pavé diamonds along the clasp and tip.",
                "variants": [
                    ("16cm", "Yellow Gold", "MS-BRC-002-16", 4),
                    ("17cm", "Yellow Gold", "MS-BRC-002-17", 2),
                ],
            },
            {
                "name": "Vesper Gold Chain Stack",
                "sku": "MS-BRC-003",
                "category": "Bracelets",
                "collections": ["Everyday Fine", "Signature Gold"],
                "materials": ["Yellow Gold"],
                "price": Decimal("3150.00"),
                "sale_price": Decimal("2790.00"),
                "featured": False,
                "popularity": 80,
                "photos": ["bracelets", "nail_cuff_gold"],
                "desc": "Four curated layering chains—paperclip, herringbone, beaded, and figaro—in warm gold.",
                "variants": [
                    ("17cm", "Yellow Gold", "MS-BRC-003-17", 8),
                    ("18cm", "Yellow Gold", "MS-BRC-003-18", 5),
                ],
            },
            {
                "name": "Étoile Baroque Pearl Drops",
                "sku": "MS-EAR-001",
                "category": "Earrings",
                "collections": ["Sculptural Pearls", "Bridal & Heirloom"],
                "materials": ["Freshwater Pearl", "Yellow Gold"],
                "price": Decimal("1680.00"),
                "sale_price": None,
                "featured": True,
                "popularity": 90,
                "photos": ["pearls", "teardrop"],
                "desc": "Luminous baroque freshwater pearls suspended from organic sculpted gold hoops.",
                "variants": [
                    ("One Size", "Gold / Pearl", "MS-EAR-001-OS", 12),
                ],
            },
            {
                "name": "Arcadia Twisted Gold Hoops",
                "sku": "MS-EAR-002",
                "category": "Earrings",
                "collections": ["Signature Gold", "Everyday Fine"],
                "materials": ["Yellow Gold"],
                "price": Decimal("1450.00"),
                "sale_price": Decimal("1280.00"),
                "featured": False,
                "popularity": 84,
                "photos": ["signature", "teardrop"],
                "desc": "Rope-twisted gold hoops crafted for featherlight balance with mirror-finish sheen.",
                "variants": [
                    ("22mm", "Yellow Gold", "MS-EAR-002-22", 14),
                    ("30mm", "Yellow Gold", "MS-EAR-002-30", 9),
                ],
            },
        ]

        created_variants = []
        for spec in products_spec:
            prod, _ = Product.objects.update_or_create(
                sku=spec["sku"],
                defaults={
                    "name": spec["name"],
                    "description": spec["desc"],
                    "care_instructions": "Store separately in your DORÉLLE suede pouch. Wipe gently with a dry polishing cloth after wear.",
                    "category": categories[spec["category"]],
                    "price": spec["price"],
                    "sale_price": spec["sale_price"],
                    "is_featured": spec["featured"],
                    "is_published": True,
                    "is_demo": True,
                    "popularity": spec["popularity"],
                },
            )
            prod.collections.set([collections[c] for c in spec["collections"]])
            prod.materials.set([materials[m] for m in spec["materials"]])

            prod.images.all().delete()
            for idx, p_key in enumerate(spec["photos"]):
                pi = ProductImage(product=prod, alt=f"{prod.name} view {idx + 1}", position=idx)
                pi.image.save(
                    f"{prod.slug}-{idx + 1}.jpg",
                    _load_real_photo(p_key, f"{prod.slug}-{idx + 1}.jpg", max_dim=1100),
                    save=True,
                )

            for size, colour, v_sku, stock in spec["variants"]:
                var, v_new = Variant.objects.update_or_create(
                    sku=v_sku,
                    defaults={
                        "product": prod,
                        "size": size,
                        "colour": colour,
                        "low_stock_threshold": 3,
                    },
                )
                if v_new:
                    var.stock = stock
                    var.save(update_fields=["stock"])
                    StockMovement.objects.create(variant=var, change=stock, reason="restock")
                created_variants.append(var)

        ShippingMethod.objects.filter(
            name__in=["Accra Express Courier", "Atelier Private Pickup (Cantonments)"]
        ).update(is_active=False)
        shipping_standard, _ = ShippingMethod.objects.update_or_create(
            name="Kumasi Express Courier",
            defaults={"fee": Decimal("35.00"), "estimated_days": "Same-day / next business day in Kumasi", "is_active": True},
        )
        ShippingMethod.objects.update_or_create(
            name="Nationwide Insured Delivery",
            defaults={"fee": Decimal("85.00"), "estimated_days": "2-4 business days across Ghana", "is_active": True},
        )

        DiscountCode.objects.get_or_create(
            code="DORELLE10",
            defaults={
                "kind": DiscountCode.Kind.PERCENT,
                "value": Decimal("10.00"),
                "min_purchase": Decimal("500.00"),
                "is_active": True,
            },
        )
        DiscountCode.objects.get_or_create(
            code="MAISON10",
            defaults={
                "kind": DiscountCode.Kind.PERCENT,
                "value": Decimal("10.00"),
                "min_purchase": Decimal("500.00"),
                "is_active": True,
            },
        )
        DiscountCode.objects.get_or_create(
            code="ATELIER150",
            defaults={
                "kind": DiscountCode.Kind.FIXED,
                "value": Decimal("150.00"),
                "min_purchase": Decimal("1200.00"),
                "is_active": True,
            },
        )

        if not Testimonial.objects.exists():
            Testimonial.objects.bulk_create([
                Testimonial(
                    author="Akosua B.",
                    rating=5,
                    body="The Solenne stacking bands arrived in the most thoughtful suede case. The weight and satin gold finish feel truly heirloom.",
                    is_published=True,
                ),
                Testimonial(
                    author="Efua D.",
                    rating=5,
                    body="Ordered the Étoile pearl drops online from Kumasi—delivered the next afternoon with impeccable attention to detail.",
                    is_published=True,
                ),
                Testimonial(
                    author="Nana K.",
                    rating=5,
                    body="Virtual sizing guidance with the DORÉLLE online concierge made choosing our solitaire effortless.",
                    is_published=True,
                ),
            ])
        else:
            Testimonial.objects.filter(author="Efua D.").update(
                body="Ordered the Étoile pearl drops online from Kumasi—delivered the next afternoon with impeccable attention to detail."
            )
            Testimonial.objects.filter(author="Nana K.").update(
                body="Virtual sizing guidance with the DORÉLLE online concierge made choosing our solitaire effortless."
            )

        if not Order.objects.filter(is_demo=True).exists() and created_variants:
            now = timezone.now()
            demo_statuses = [
                (Order.Status.DELIVERED, 6, 0),
                (Order.Status.SHIPPED, 4, 2),
                (Order.Status.PROCESSING, 2, 4),
                (Order.Status.PAID, 0, 6),
            ]
            for idx, (st, days_ago, v_idx) in enumerate(demo_statuses):
                variant = created_variants[v_idx % len(created_variants)]
                unit_price = variant.price_override or variant.product.effective_price
                subtotal = unit_price
                total = subtotal + shipping_standard.fee
                order = Order.objects.create(
                    user=customer,
                    email=customer.email,
                    phone=customer.phone,
                    status=st,
                    ship_name="Ama Osei",
                    ship_line1="18 Ahodwo Avenue",
                    ship_city="Kumasi",
                    ship_region="Ashanti",
                    ship_country="GH",
                    shipping_method=shipping_standard,
                    subtotal=subtotal,
                    shipping_fee=shipping_standard.fee,
                    discount_total=Decimal("0.00"),
                    total=total,
                    is_demo=True,
                    tracking_number=f"MS-TRK-0{idx + 1}" if st in (Order.Status.SHIPPED, Order.Status.DELIVERED) else "",
                )
                Order.objects.filter(pk=order.pk).update(created_at=now - timedelta(days=days_ago))
                OrderItem.objects.create(
                    order=order,
                    variant=variant,
                    product_name=variant.product.name,
                    variant_label=f"{variant.size} / {variant.colour}",
                    unit_price=unit_price,
                    quantity=1,
                )
                OrderStatusEvent.objects.create(order=order, status=st, note="Demo seeded order")
                Payment.objects.create(
                    order=order,
                    reference=f"PAY-DEMO-{order.reference}",
                    channel="mobile_money" if idx % 2 else "card",
                    amount=total,
                    currency="GHS",
                    state=Payment.State.SUCCESS,
                )
        else:
            Order.objects.filter(is_demo=True, ship_city="Accra").update(
                ship_line1="18 Ahodwo Avenue",
                ship_city="Kumasi",
                ship_region="Ashanti",
                shipping_method=shipping_standard,
            )

        if not AuditLog.objects.exists():
            AuditLog.objects.create(
                actor=admin_user,
                action="system.seed_demo",
                target="Catalog",
                detail={"products": Product.objects.filter(is_demo=True).count()},
            )

        self.stdout.write(self.style.SUCCESS("Seeded DORÉLLE demo catalog with all 14 real jewelry photos."))
