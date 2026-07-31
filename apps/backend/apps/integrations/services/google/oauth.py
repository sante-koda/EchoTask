import secrets
from urllib.parse import urlencode

from django.conf import settings
from django.urls import reverse


def generate_oauth_url(request):
    state = secrets.token_urlsafe(32)
    request.session["google_oauth_state"] = state
    request.session["google_oauth_user_id"] = str(request.user.id)

    params = {
        "client_id": settings.GOOGLE_CLIENT_ID,
        "redirect_uri": settings.GOOGLE_REDIRECT_URI,
        "response_type": "code",
        "scope": " ".join([
            "https://www.googleapis.com/auth/calendar.readonly",
            "https://www.googleapis.com/auth/drive.readonly",
        ]),
        "access_type": "offline",
        "prompt": "consent",
        "state": state,
    }

    return f"https://accounts.google.com/o/oauth2/v2/auth?{urlencode(params)}"


def validate_state(request, state):
    expected = request.session.pop("google_oauth_state", None)
    if not expected or not state:
        return False
    return secrets.compare_digest(expected, state)


def get_oauth_user_id(request):
    return request.session.pop("google_oauth_user_id", None)


def exchange_code_for_tokens(code):
    import requests

    token_url = "https://oauth2.googleapis.com/token"
    data = {
        "code": code,
        "client_id": settings.GOOGLE_CLIENT_ID,
        "client_secret": settings.GOOGLE_CLIENT_SECRET,
        "redirect_uri": settings.GOOGLE_REDIRECT_URI,
        "grant_type": "authorization_code",
    }
    resp = requests.post(token_url, data=data, timeout=30)
    resp.raise_for_status()
    return resp.json()
