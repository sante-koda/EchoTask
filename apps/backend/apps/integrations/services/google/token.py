from datetime import datetime, timedelta, timezone

from django.utils import timezone as django_timezone

from apps.integrations.models import ConnectedAccount


def store_tokens(user, provider, access_token, refresh_token="", expires_in=None):
    expires_at = None
    if expires_in:
        expires_at = django_timezone.now() + timedelta(seconds=expires_in)

    account, created = ConnectedAccount.objects.update_or_create(
        user=user,
        provider=provider,
        defaults={
            "access_token": access_token,
            "refresh_token": refresh_token or "",
            "expires_at": expires_at,
            "status": ConnectedAccount.Status.ACTIVE,
        },
    )
    return account


def get_tokens(user, provider):
    try:
        return ConnectedAccount.objects.get(
            user=user,
            provider=provider,
            status=ConnectedAccount.Status.ACTIVE,
        )
    except ConnectedAccount.DoesNotExist:
        return None


def revoke_tokens(user, provider):
    ConnectedAccount.objects.filter(
        user=user,
        provider=provider,
    ).update(status=ConnectedAccount.Status.DISCONNECTED)


def is_connected(user, provider):
    return ConnectedAccount.objects.filter(
        user=user,
        provider=provider,
        status=ConnectedAccount.Status.ACTIVE,
    ).exists()
