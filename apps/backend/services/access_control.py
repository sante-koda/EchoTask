from django.db.models import Q

from apps.meetings.models import Meeting


def accessible_meetings(user):
    if user.is_staff or user.role == "admin":
        return Meeting.objects.select_related("created_by").all()
    return Meeting.objects.select_related("created_by").filter(
        Q(created_by=user)
        | Q(participants=user)
    ).distinct()
