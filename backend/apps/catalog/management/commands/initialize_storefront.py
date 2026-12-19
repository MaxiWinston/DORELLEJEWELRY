from pathlib import Path

from django.conf import settings
from django.core.management import call_command
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.catalog.models import Product
from apps.cms.models import SiteSettings


class Command(BaseCommand):
    help = "Load the initial storefront catalog into an empty database."

    @transaction.atomic
    def handle(self, *args, **options):
        if Product.objects.exists() or SiteSettings.objects.exists():
            self.stdout.write("Storefront already initialized; skipping.")
            return
        fixture = Path(settings.BASE_DIR) / "storefront.json"
        call_command("loaddata", str(fixture), verbosity=1)
