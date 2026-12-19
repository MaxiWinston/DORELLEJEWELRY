from django.db import models


class SiteSettings(models.Model):
    """Singleton: announcement bar, contact details, socials, About copy."""
    announcement_text = models.CharField(max_length=200, blank=True)
    announcement_active = models.BooleanField(default=False)
    about_title = models.CharField(max_length=200, blank=True)
    about_body = models.TextField(blank=True)
    contact_email = models.EmailField(blank=True)
    contact_phone = models.CharField(max_length=40, blank=True)
    contact_address = models.TextField(blank=True)
    instagram_url = models.URLField(blank=True)
    facebook_url = models.URLField(blank=True)
    tiktok_url = models.URLField(blank=True)


class Banner(models.Model):
    class Slot(models.TextChoices):
        HERO = "hero"
        CAMPAIGN = "campaign"

    slot = models.CharField(max_length=10, choices=Slot.choices)
    headline = models.CharField(max_length=160)
    subtext = models.CharField(max_length=300, blank=True)
    image = models.ImageField(upload_to="banners/")
    cta_label = models.CharField(max_length=40, blank=True)
    cta_url = models.CharField(max_length=200, blank=True)
    is_active = models.BooleanField(default=True)
    position = models.PositiveIntegerField(default=0)


class Testimonial(models.Model):
    author = models.CharField(max_length=100)
    rating = models.PositiveSmallIntegerField(default=5)
    body = models.TextField()
    is_published = models.BooleanField(default=False)


class NewsletterSubscriber(models.Model):
    email = models.EmailField(unique=True)
    subscribed_at = models.DateTimeField(auto_now_add=True)
