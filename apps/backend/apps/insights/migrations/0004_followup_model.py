from django.db import migrations, models
import uuid


class Migration(migrations.Migration):

    dependencies = [
        ('insights', '0003_add_performance_indexes'),
        ('meetings', '0008_add_performance_indexes'),
    ]

    operations = [
        migrations.CreateModel(
            name='FollowUp',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('content', models.TextField()),
                ('confidence', models.FloatField()),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('meeting', models.ForeignKey(on_delete=models.CASCADE, related_name='follow_ups', to='meetings.meeting')),
                ('transcript_segment', models.ForeignKey(blank=True, null=True, on_delete=models.SET_NULL, to='meetings.transcriptsegment')),
            ],
            options={
                'verbose_name': 'Follow-Up',
                'verbose_name_plural': 'Follow-Ups',
                'db_table': 'follow_ups',
                'ordering': ['-created_at'],
            },
        ),
    ]
