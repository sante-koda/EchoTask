import logging

from rest_framework.exceptions import PermissionDenied, NotAuthenticated

from .models import Meeting

logger = logging.getLogger(__name__)


def get_meeting_with_permissions(view, meeting_id):
    """
    Get a meeting by ID and check object permissions.
    
    This is a shared utility function for views that need to retrieve a meeting
    and verify the user has permission to access it.
    
    Args:
        view: The DRF view instance (for checking permissions)
        meeting_id: The UUID of the meeting to retrieve
        
    Returns:
        Meeting instance if found and user has permission, None otherwise
    """
    try:
        meeting = Meeting.objects.get(id=meeting_id)
    except Meeting.DoesNotExist:
        return None
    try:
        view.check_object_permissions(view.request, meeting)
    except (PermissionDenied, NotAuthenticated):
        return None
    return meeting
