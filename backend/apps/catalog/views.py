import django_filters
from django.db.models import Sum
from rest_framework import decorators, parsers, status, viewsets
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from apps.accounts.permissions import role_permission
from apps.auditlog.utils import record_audit
from .models import (
    Category,
    Collection,
    Favourite,
    Material,
    Product,
    ProductImage,
    StockMovement,
    Variant,
)
from .serializers import (
    CategorySerializer,
    CollectionSerializer,
    FavouriteSerializer,
    MaterialSerializer,
    ProductImageSerializer,
    ProductSerializer,
    VariantSerializer,
)


def _is_product_staff(user):
    return bool(user and user.is_authenticated and user.role in ("super_admin", "product_manager"))


class ProductFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(field_name="category__slug")
    collection = django_filters.CharFilter(field_name="collections__slug")
    material = django_filters.NumberFilter(field_name="materials__id")
    min_price = django_filters.NumberFilter(field_name="price", lookup_expr="gte")
    max_price = django_filters.NumberFilter(field_name="price", lookup_expr="lte")
    in_stock = django_filters.BooleanFilter(method="filter_in_stock")

    class Meta:
        model = Product
        fields = ["category", "collection", "material", "is_featured", "is_published", "is_demo"]

    def filter_in_stock(self, queryset, name, value):
        qs = queryset.annotate(total_variant_stock=Sum("variants__stock"))
        return qs.filter(total_variant_stock__gt=0) if value else qs


class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    lookup_field = "slug"
    search_fields = ["name"]

    def get_queryset(self):
        qs = Category.objects.all()
        if not (_is_product_staff(self.request.user) and self.request.query_params.get("all") == "1"):
            qs = qs.filter(is_visible=True)
        return qs

    def get_object(self):
        lookup = self.kwargs.get(self.lookup_field)
        if lookup and lookup.isdigit():
            self.lookup_field = "pk"
        return super().get_object()

    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [AllowAny()]
        return [role_permission("super_admin", "product_manager")()]

    def perform_create(self, serializer):
        obj = serializer.save()
        record_audit(self.request, "category.create", f"Category#{obj.id}", {"name": obj.name})

    def perform_update(self, serializer):
        obj = serializer.save()
        record_audit(self.request, "category.update", f"Category#{obj.id}", {"name": obj.name})

    def perform_destroy(self, instance):
        record_audit(self.request, "category.delete", f"Category#{instance.id}", {"name": instance.name})
        instance.delete()


class CollectionViewSet(viewsets.ModelViewSet):
    serializer_class = CollectionSerializer
    lookup_field = "slug"
    search_fields = ["name", "description"]

    def get_queryset(self):
        qs = Collection.objects.all()
        if not (_is_product_staff(self.request.user) and self.request.query_params.get("all") == "1"):
            qs = qs.filter(is_visible=True)
        return qs

    def get_object(self):
        lookup = self.kwargs.get(self.lookup_field)
        if lookup and lookup.isdigit():
            self.lookup_field = "pk"
        return super().get_object()

    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [AllowAny()]
        return [role_permission("super_admin", "product_manager")()]

    def perform_create(self, serializer):
        obj = serializer.save()
        record_audit(self.request, "collection.create", f"Collection#{obj.id}", {"name": obj.name})

    def perform_update(self, serializer):
        obj = serializer.save()
        record_audit(self.request, "collection.update", f"Collection#{obj.id}", {"name": obj.name})

    def perform_destroy(self, instance):
        record_audit(self.request, "collection.delete", f"Collection#{instance.id}", {"name": instance.name})
        instance.delete()


class MaterialViewSet(viewsets.ModelViewSet):
    queryset = Material.objects.order_by("name")
    serializer_class = MaterialSerializer
    pagination_class = None

    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [AllowAny()]
        return [role_permission("super_admin", "product_manager")()]


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    filterset_class = ProductFilter
    search_fields = ["name", "sku", "description", "category__name"]
    ordering_fields = ["price", "popularity", "created_at", "name"]
    lookup_field = "slug"

    def get_queryset(self):
        qs = Product.objects.select_related("category").prefetch_related(
            "collections", "materials", "images", "variants"
        )
        if not (_is_product_staff(self.request.user) and self.request.query_params.get("include_unpublished") == "1"):
            qs = qs.filter(is_published=True)
        return qs.distinct()

    def get_object(self):
        lookup = self.kwargs.get(self.lookup_field)
        if lookup and lookup.isdigit():
            self.lookup_field = "pk"
        return super().get_object()

    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [AllowAny()]
        return [role_permission("super_admin", "product_manager")()]

    def perform_create(self, serializer):
        product = serializer.save()
        record_audit(self.request, "product.create", f"Product#{product.id}", {"sku": product.sku, "name": product.name})

    def perform_update(self, serializer):
        product = serializer.save()
        record_audit(self.request, "product.update", f"Product#{product.id}", {"sku": product.sku, "name": product.name})

    def perform_destroy(self, instance):
        record_audit(self.request, "product.delete", f"Product#{instance.id}", {"sku": instance.sku})
        instance.delete()

    @decorators.action(
        detail=True,
        methods=["post"],
        parser_classes=[parsers.MultiPartParser, parsers.FormParser],
        permission_classes=[role_permission("super_admin", "product_manager")],
    )
    def images(self, request, slug=None):
        product = self.get_object()
        serializer = ProductImageSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        img = serializer.save(product=product)
        record_audit(request, "product.image_add", f"Product#{product.id}", {"image_id": img.id})
        return Response(ProductImageSerializer(img, context={"request": request}).data, status=status.HTTP_201_CREATED)

    @decorators.action(
        detail=True,
        methods=["delete"],
        url_path=r"images/(?P<image_id>\d+)",
        permission_classes=[role_permission("super_admin", "product_manager")],
    )
    def delete_image(self, request, slug=None, image_id=None):
        product = self.get_object()
        img = ProductImage.objects.filter(product=product, id=image_id).first()
        if not img:
            return Response(status=status.HTTP_404_NOT_FOUND)
        img.delete()
        record_audit(request, "product.image_delete", f"Product#{product.id}", {"image_id": image_id})
        return Response(status=status.HTTP_204_NO_CONTENT)


class VariantViewSet(viewsets.ModelViewSet):
    queryset = Variant.objects.select_related("product").all()
    serializer_class = VariantSerializer
    permission_classes = [role_permission("super_admin", "product_manager")]
    filterset_fields = ["product"]

    @decorators.action(detail=True, methods=["post"], url_path="adjust-stock")
    def adjust_stock(self, request, pk=None):
        variant = self.get_object()
        try:
            delta = int(request.data.get("delta", 0))
        except (TypeError, ValueError):
            return Response({"detail": "Invalid stock delta."}, status=status.HTTP_400_BAD_REQUEST)
        new_stock = variant.stock + delta
        if new_stock < 0:
            return Response({"detail": "Stock cannot be negative."}, status=status.HTTP_400_BAD_REQUEST)
        reason = (request.data.get("reason") or "adjustment")[:40]
        variant.stock = new_stock
        variant.save(update_fields=["stock"])
        StockMovement.objects.create(variant=variant, change=delta, reason=reason)
        record_audit(
            request,
            "variant.stock_adjust",
            f"Variant#{variant.id}",
            {"sku": variant.sku, "delta": delta, "new_stock": new_stock, "reason": reason},
        )
        return Response(VariantSerializer(variant).data)


class FavouriteViewSet(viewsets.ModelViewSet):
    serializer_class = FavouriteSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        return Favourite.objects.filter(user=self.request.user).select_related("product")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @decorators.action(detail=False, methods=["post"])
    def toggle(self, request):
        product_id = request.data.get("product_id")
        if not product_id:
            return Response({"detail": "product_id required."}, status=status.HTTP_400_BAD_REQUEST)
        fav = Favourite.objects.filter(user=request.user, product_id=product_id).first()
        if fav:
            fav.delete()
            return Response({"favourited": False})
        product = Product.objects.filter(id=product_id, is_published=True).first()
        if not product:
            return Response({"detail": "Product not found."}, status=status.HTTP_404_NOT_FOUND)
        Favourite.objects.create(user=request.user, product=product)
        return Response({"favourited": True}, status=status.HTTP_201_CREATED)
