from django.db import migrations


def update_storefront_copy(apps, schema_editor):
    Banner = apps.get_model("cms", "Banner")
    SiteSettings = apps.get_model("cms", "SiteSettings")
    Collection = apps.get_model("catalog", "Collection")

    Banner.objects.filter(slot="hero", headline="Quiet Radiance in Warm Gold").update(
        headline="Contemporary Jewellery from Kumasi",
        subtext="Explore pieces for everyday wear and celebrations, curated in Kumasi and delivered across Ghana.",
    )
    SiteSettings.objects.filter(
        about_body="Founded by Adwoa Oppong Dwumah, DORÉLLE is an online-only fine jewellery house based in Kumasi, Ghana. Every ring, pendant, and cuff is finished in warm gold or sterling silver and dispatched nationwide in insured presentation packaging."
    ).update(
        about_body="Founded by Adwoa Oppong Dwumah, DORÉLLE is an online jewellery house based in Kumasi, Ghana. Our collection brings together pieces for everyday wear and special celebrations, with delivery across Ghana."
    )
    Collection.objects.filter(name="Signature Gold").update(
        name="Sculptural Forms",
        description="Distinctive silhouettes for everyday wear and special occasions.",
    )


class Migration(migrations.Migration):
    dependencies = [
        ("cms", "0001_initial"),
        ("catalog", "0001_initial"),
    ]
    operations = [migrations.RunPython(update_storefront_copy, migrations.RunPython.noop)]
