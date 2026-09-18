# Standardize Pagination on DRF PageNumberPagination

Task and user list endpoints use manual `django.core.paginator.Paginator` with a custom response shape (`page`, `total_pages`), while meeting endpoints use DRF's built-in `PageNumberPagination` (`count`, `next`, `previous`). The frontend type `PaginatedResults<T>` only supports the DRF shape, silently dropping `page`/`total_pages`.

We will refactor `TaskListView` and `UserListView` to use DRF's `PageNumberPagination`, eliminating manual pagination logic and unifying the API response shape across all list endpoints.

This removes ~100 lines of duplicated pagination code, ensures the frontend receives consistent data, and makes future filtering/ordering additions trivial via DRF filter backends.
