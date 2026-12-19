from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/auth/", include("apps.accounts.urls")),
    path("api/catalog/", include("apps.catalog.urls")),
    path("api/orders/", include("apps.orders.urls")),
    path("api/promotions/", include("apps.promotions.urls")),
    path("api/cms/", include("apps.cms.urls")),
    path("api/audit/", include("apps.auditlog.urls")),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
