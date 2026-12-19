from rest_framework import serializers
from .models import Banner, NewsletterSubscriber, SiteSettings, Testimonial


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = [
            "id", "announcement_text", "announcement_active",
            "about_title", "about_body",
            "contact_email", "contact_phone", "contact_address",
            "instagram_url", "facebook_url", "tiktok_url",
        ]


class BannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Banner
        fields = ["id", "slot", "headline", "subtext", "image", "cta_label", "cta_url", "is_active", "position"]


class TestimonialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Testimonial
        fields = ["id", "author", "rating", "body", "is_published"]


class NewsletterSubscriberSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsletterSubscriber
        fields = ["id", "email", "subscribed_at"]
