import logging
import re
from datetime import timedelta

import requests
from django.conf import settings
from django.utils import timezone

from apps.integrations.models import ConnectedAccount, ExternalMeeting
from apps.integrations.services.google.token import get_tokens, store_tokens

logger = logging.getLogger(__name__)

CALENDAR_BASE = "https://www.googleapis.com/calendar/v3"


def _refresh_access_token(account):
    resp = requests.post(
        "https://oauth2.googleapis.com/token",
        data={
            "client_id": settings.GOOGLE_CLIENT_ID,
            "client_secret": settings.GOOGLE_CLIENT_SECRET,
            "refresh_token": account.refresh_token,
            "grant_type": "refresh_token",
        },
        timeout=30,
    )
    resp.raise_for_status()
    data = resp.json()
    store_tokens(
        user=account.user,
        provider=ConnectedAccount.Provider.GOOGLE,
        access_token=data["access_token"],
        refresh_token=account.refresh_token,
        expires_in=data.get("expires_in"),
    )
    return data["access_token"]


def _get_valid_token(user):
    account = get_tokens(user, ConnectedAccount.Provider.GOOGLE)
    if not account:
        raise PermissionError("Google account not connected.")
    if account.expires_at and account.expires_at <= timezone.now():
        if account.refresh_token:
            return _refresh_access_token(account)
        raise PermissionError("Token expired and no refresh token available.")
    return account.access_token


def _fetch_events(access_token, time_min=None, time_max=None):
    headers = {"Authorization": f"Bearer {access_token}"}
    params = {
        "singleEvents": "true",
        "orderBy": "startTime",
        "maxResults": 50,
    }
    if time_min:
        params["timeMin"] = time_min
    if time_max:
        params["timeMax"] = time_max

    resp = requests.get(
        f"{CALENDAR_BASE}/calendars/primary/events",
        headers=headers,
        params=params,
        timeout=30,
    )
    resp.raise_for_status()
    return resp.json().get("items", [])


MEET_RE = re.compile(r"https://meet\.google\.com/\S+")


def _extract_meet_url(event):
    conf = event.get("conferenceData") or {}
    for entry in conf.get("entryPoints", []):
        if entry.get("entryPointType") == "video" and entry.get("uri"):
            return entry["uri"]
    desc = event.get("description", "") or ""
    match = MEET_RE.search(desc)
    if match:
        return match.group(0)
    return ""


def _normalize_event(event, user):
    start = event.get("start", {})
    end = event.get("end", {})
    meet_url = _extract_meet_url(event)
    return {
        "user": user,
        "provider": ExternalMeeting.Provider.GOOGLE,
        "external_id": event["id"],
        "title": event.get("summary", "(No Title)"),
        "description": event.get("description", ""),
        "meeting_url": meet_url,
        "platform": ExternalMeeting.Platform.GOOGLE_MEET if meet_url else "",
        "start_time": start.get("dateTime") or start.get("date"),
        "end_time": end.get("dateTime") or end.get("date"),
    }


def sync_calendar(user):
    access_token = _get_valid_token(user)
    now = timezone.now()
    time_min = now.isoformat()
    time_max = (now + timedelta(days=14)).isoformat()

    items = _fetch_events(access_token, time_min=time_min, time_max=time_max)
    created = 0
    for event in items:
        data = _normalize_event(event, user)
        if not data["start_time"] or not data["end_time"]:
            continue
        _, is_new = ExternalMeeting.objects.update_or_create(
            user=user,
            provider=ExternalMeeting.Provider.GOOGLE,
            external_id=data["external_id"],
            defaults={
                "title": data["title"],
                "description": data["description"],
                "meeting_url": data["meeting_url"],
                "platform": data["platform"],
                "start_time": data["start_time"],
                "end_time": data["end_time"],
            },
        )
        if is_new:
            created += 1
    return created
