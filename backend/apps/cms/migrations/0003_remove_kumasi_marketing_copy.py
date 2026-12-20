from django.db import migrations


def update_copy(apps, schema_editor):
    Banner = apps.get_model("cms", "Banner")
    SiteSettings = apps.get_model("cms", "SiteSettings")
    Banner.objects.filter(slot="hero", headline="Contemporary Jewellery from Kumasi").update(
        headline="Contemporary Jewellery",
        subtext="Explore pieces for everyday wear and special celebrations, with delivery across Ghana.",
    )
    SiteSettings.objects.filter(about_title="Fine Jewellery from Kumasi, Exclusively Online").update(
        about_title="Contemporary Jewellery Online",
    )
    SiteSettings.objects.filter(
        about_body="Founded by Adwoa Oppong Dwumah, DORÉLLE is an online jewellery house based in Kumasi, Ghana. Our collection brings together pieces for everyday wear and special celebrations, with delivery across Ghana."
    ).update(
        about_body="Founded by Adwoa Oppong Dwumah, DORÉLLE is an online jewellery house in Ghana. Our collection brings together pieces for everyday wear and special celebrations, with delivery across Ghana."
    )
    SiteSettings.objects.filter(
        announcement_text="Online-only fine jewellery from Kumasi — insured delivery across Kumasi & nationwide Ghana"
    ).update(announcement_text="Online jewellery · Insured delivery across Ghana")


class Migration(migrations.Migration):
    dependencies = [("cms", "0002_ghanaian_storefront_copy")]
    operations = [migrations.RunPython(update_copy, migrations.RunPython.noop)]
