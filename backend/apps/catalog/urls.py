from rest_framework.routers import DefaultRouter
from .views import (
    CategoryViewSet,
    CollectionViewSet,
    FavouriteViewSet,
    MaterialViewSet,
    ProductViewSet,
    VariantViewSet,
)

router = DefaultRouter()
router.register("categories", CategoryViewSet, basename="category")
router.register("collections", CollectionViewSet, basename="collection")
router.register("materials", MaterialViewSet, basename="material")
router.register("products", ProductViewSet, basename="product")
router.register("variants", VariantViewSet, basename="variant")
router.register("favourites", FavouriteViewSet, basename="favourite")
urlpatterns = router.urls
