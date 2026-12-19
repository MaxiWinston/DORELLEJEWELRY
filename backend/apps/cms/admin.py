from django.contrib import admin
from .models import Banner, NewsletterSubscriber, SiteSettings, Testimonial

admin.site.register(SiteSettings)
admin.site.register(Banner)
admin.site.register(Testimonial)
admin.site.register(NewsletterSubscriber)
