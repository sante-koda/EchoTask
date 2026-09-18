# Centralize Error Response Formatting via DRF Exception Handler

Several API endpoints return inconsistent error shapes: some use `{code, message}` objects, others return plain strings. The code-standards define `{success, data, error: {code, message}}` as canonical, but individual views can deviate.

We will create a custom DRF exception handler in `config/exceptions.py` that catches all DRF exceptions (ValidationError, PermissionDenied, NotFound, Throttled, etc.) and formats them to the canonical error shape. Individual views will no longer need to manually construct error responses for standard HTTP errors.

This eliminates error format inconsistencies across all endpoints, removes ~200 lines of duplicated error response boilerplate, and ensures new endpoints automatically comply with the error contract.
