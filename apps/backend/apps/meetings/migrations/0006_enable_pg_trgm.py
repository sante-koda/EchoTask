from django.db import migrations, connection


def enable_pg_trgm(apps, schema_editor):
    if connection.vendor == "postgresql":
        with connection.cursor() as cursor:
            cursor.execute("CREATE EXTENSION IF NOT EXISTS pg_trgm;")


class Migration(migrations.Migration):
    dependencies = [
        ("meetings", "0005_alter_meeting_processing_status"),
    ]

    operations = [
        migrations.RunPython(enable_pg_trgm, reverse_code=migrations.RunPython.noop),
    ]
