from django.db import transaction
from rest_framework import serializers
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


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ["id", "name", "slug", "image", "is_visible", "position", "product_count"]

    def get_product_count(self, obj):
        return obj.products.filter(is_published=True).count()


class CollectionSerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Collection
        fields = ["id", "name", "slug", "description", "image", "is_visible", "position", "product_count"]

    def get_product_count(self, obj):
        return obj.products.filter(is_published=True).count()


class MaterialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Material
        fields = ["id", "name"]


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ["id", "image", "alt", "position"]


class VariantSerializer(serializers.ModelSerializer):
    is_low_stock = serializers.BooleanField(read_only=True)
    effective_price = serializers.SerializerMethodField()
    product_name = serializers.CharField(source="product.name", read_only=True)
    product_slug = serializers.CharField(source="product.slug", read_only=True)

    class Meta:
        model = Variant
        fields = [
            "id", "product", "product_name", "product_slug",
            "size", "colour", "sku", "stock", "low_stock_threshold",
            "price_override", "is_low_stock", "effective_price",
        ]
        read_only_fields = ["product"]

    def get_effective_price(self, obj):
        return str(obj.price_override or obj.product.effective_price)


class VariantWriteInputSerializer(serializers.Serializer):
    id = serializers.IntegerField(required=False)
    size = serializers.CharField(max_length=30, required=False, allow_blank=True, default="")
    colour = serializers.CharField(max_length=50, required=False, allow_blank=True, default="")
    sku = serializers.CharField(max_length=50)
    stock = serializers.IntegerField(min_value=0, default=0)
    low_stock_threshold = serializers.IntegerField(min_value=0, default=3)
    price_override = serializers.DecimalField(max_digits=10, decimal_places=2, required=False, allow_null=True)


class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    collections = CollectionSerializer(many=True, read_only=True)
    materials = MaterialSerializer(many=True, read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    variants = VariantSerializer(many=True, read_only=True)
    effective_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    total_stock = serializers.SerializerMethodField()
    primary_image = serializers.SerializerMethodField()

    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(), source="category", write_only=True
    )
    collection_ids = serializers.PrimaryKeyRelatedField(
        queryset=Collection.objects.all(), source="collections", many=True, write_only=True, required=False
    )
    material_ids = serializers.PrimaryKeyRelatedField(
        queryset=Material.objects.all(), source="materials", many=True, write_only=True, required=False
    )
    variants_input = VariantWriteInputSerializer(many=True, write_only=True, required=False)

    class Meta:
        model = Product
        fields = [
            "id", "name", "slug", "sku", "description", "care_instructions",
            "category", "collections", "materials",
            "category_id", "collection_ids", "material_ids", "variants_input",
            "price", "sale_price", "effective_price",
            "is_featured", "is_published", "is_demo", "popularity",
            "images", "variants", "total_stock", "primary_image",
            "created_at", "updated_at",
        ]

    def get_total_stock(self, obj):
        return sum(v.stock for v in obj.variants.all())

    def get_primary_image(self, obj):
        first = obj.images.first()
        if not first or not first.image:
            return None
        request = self.context.get("request")
        url = first.image.url
        return request.build_absolute_uri(url) if request else url

    @transaction.atomic
    def create(self, validated_data):
        variants_data = validated_data.pop("variants_input", [])
        collections = validated_data.pop("collections", [])
        materials = validated_data.pop("materials", [])
        product = Product.objects.create(**validated_data)
        if collections:
            product.collections.set(collections)
        if materials:
            product.materials.set(materials)
        for v_data in variants_data:
            v_data.pop("id", None)
            variant = Variant.objects.create(product=product, **v_data)
            if variant.stock > 0:
                StockMovement.objects.create(variant=variant, change=variant.stock, reason="restock")
        return product

    @transaction.atomic
    def update(self, instance, validated_data):
        variants_data = validated_data.pop("variants_input", None)
        collections = validated_data.pop("collections", None)
        materials = validated_data.pop("materials", None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if collections is not None:
            instance.collections.set(collections)
        if materials is not None:
            instance.materials.set(materials)
        if variants_data is not None:
            keep_ids = []
            for v_data in variants_data:
                v_id = v_data.pop("id", None)
                if v_id:
                    variant = Variant.objects.filter(id=v_id, product=instance).first()
                    if variant:
                        old_stock = variant.stock
                        for k, val in v_data.items():
                            setattr(variant, k, val)
                        variant.save()
                        delta = variant.stock - old_stock
                        if delta != 0:
                            StockMovement.objects.create(variant=variant, change=delta, reason="adjustment")
                        keep_ids.append(variant.id)
                        continue
                variant = Variant.objects.create(product=instance, **v_data)
                if variant.stock > 0:
                    StockMovement.objects.create(variant=variant, change=variant.stock, reason="restock")
                keep_ids.append(variant.id)
        return instance


class FavouriteSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.filter(is_published=True), source="product", write_only=True
    )

    class Meta:
        model = Favourite
        fields = ["id", "product", "product_id"]
