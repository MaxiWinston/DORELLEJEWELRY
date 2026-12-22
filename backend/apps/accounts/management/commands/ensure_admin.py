import os

from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand

from apps.accounts.models import User


class Command(BaseCommand):
    help = "Create or reset the owner account from ADMIN_EMAIL and ADMIN_PASSWORD."

    def handle(self, *args, **options):
        email = os.getenv("ADMIN_EMAIL", "").strip().lower()
        password = os.getenv("ADMIN_PASSWORD", "")
        if not email or not password:
            self.stdout.write("ADMIN_EMAIL/ADMIN_PASSWORD not set; skipping.")
            return

        user = User.objects.filter(email__iexact=email).first() or User(email=email)
        try:
            validate_password(password, user)
        except ValidationError as exc:
            self.stderr.write("Admin not saved: " + " ".join(exc.messages))
            return

        user.role = User.Role.SUPER_ADMIN
        user.is_staff = user.is_superuser = user.is_active = True
        user.set_password(password)
        user.save()
        self.stdout.write(f"Admin ready: {email}")
