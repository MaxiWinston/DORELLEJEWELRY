from django.db import migrations


NAMES = {'Solenne Stacking Bands': 'Stacking Bands', 'Aurelia Solitaire Ring': 'Oval Solitaire Ring', 'Lumière Diamond Drop Pendant': 'Diamond Drop Pendant', 'Infini Sculpted Pendant': 'Infinity Pendant', 'Céleste Architectural Cuff': 'Wide Cuff', 'Souverain Pavé Torque Cuff': 'Diamond Cuff', 'Étoile Baroque Pearl Drops': 'Pearl Drop Earrings', 'Arcadia Twisted Gold Hoops': 'Twisted Hoops', 'Fleur Diamond Petal Necklace': 'Petal Diamond Necklace', 'Trèfle Mother-of-Pearl Necklace': 'Mother-of-Pearl Necklace', 'Vesper Gold Chain Stack': 'Layered Chain Set', 'Dorelle Gold': 'Dorelle Classic'}

def simplify_names(apps, schema_editor):
    Product = apps.get_model("catalog", "Product")
    for old, new in NAMES.items():
        Product.objects.filter(name=old).update(name=new)


class Migration(migrations.Migration):
    dependencies = [("catalog", "0001_initial")]
    operations = [migrations.RunPython(simplify_names, migrations.RunPython.noop)]
