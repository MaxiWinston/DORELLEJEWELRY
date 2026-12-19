from django.db import models
from django.utils import timezone


class DiscountCode(models.Model):
    class Kind(models.TextChoices):
        PERCENT = "percent", "Percentage"
        FIXED = "fixed", "Fixed amount"

    code = models.CharField(max_length=40, unique=True)
    kind = models.CharField(max_length=10, choices=Kind.choices)
    value = models.DecimalField(max_digits=10, decimal_places=2)
    min_purchase = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    usage_limit = models.PositiveIntegerField(null=True, blank=True)
    times_used = models.PositiveIntegerField(default=0)
    starts_at = models.DateTimeField(null=True, blank=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)

    def is_valid_for(self, subtotal):
        now = timezone.now()
        return (self.is_active
                and (not self.starts_at or self.starts_at <= now)
                and (not self.expires_at or self.expires_at >= now)
                and (self.usage_limit is None or self.times_used < self.usage_limit)
                and subtotal >= self.min_purchase)

    def amount_off(self, subtotal):
        off = subtotal * self.value / 100 if self.kind == self.Kind.PERCENT else self.value
        return min(off, subtotal)
