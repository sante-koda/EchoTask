import os
import sys
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
sys.path.insert(0, r'C:\Users\koda\EchoTask\apps\backend')
django.setup()

from apps.users.models import User

if not User.objects.filter(email='test@example.com').exists():
    user = User.objects.create_user(
        email='test@example.com',
        password='testpass123',
        first_name='Test',
        last_name='User'
    )
    print(f'Created user: {user.email}')
else:
    print('User already exists')
