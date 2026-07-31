# EchoTask — Prioritized Remediation Plan

Ordered by risk category: Critical → High → Medium → Low

## CRITICAL Fixes
1. Fix undefined `user` variable → `request.user` in `apps/tasks/views.py` (lines 135, 180)
2. Replace placeholder SECRET_KEY with generated key in `.env` and `.env.example`
3. Remove real GEMINI_API_KEY from `.env`, replace with placeholder
4. Remove DB password from `.env`, replace with placeholder
5. Generate `.env.example` with safe placeholders
6. Add `apps/frontend/.env` to `.gitignore` or remove it
7. Make search service gracefully degrade when not on PostgreSQL

## HIGH Priority Fixes
1. Add DRF throttling to auth endpoints
2. Enable JWT refresh token rotation
3. Add notification trigger after AI insights completion
4. Fix generic exception handler backoff (exponential vs fixed)
5. Validate AI-returned transcript_segment_ids before DB write
6. Remove AIInsight dead model
7. Fix notification delivery status (don't mark DELIVERED if email fails)
8. Add `loading.tsx` and `error.tsx` files for all route groups
9. Replace hardcoded mock data on dashboard with API integration

## MEDIUM Priority Fixes
1. Remove dead PermissionMiddleware or implement it
2. Remove dead permission files (`apps/users/permissions.py`, `apps/meetings/permissions.py`)
3. Remove duplicate static URL patterns
4. Update state machine to reflect actual pipeline lifecycle
5. Fix search to include meeting participants
6. Add pagination to UserListView and TaskListView
7. Remove dead mockup components (10 files)
8. Unify duplicate PaginatedResults<T> into shared type
9. Move ApiResponse<T> to shared types file
10. Include speaker_label in AI prompt context
11. Pass timeout parameter to Gemini API call
12. Use prefetch_related to reduce insights DB queries
13. Remove create_tasks_from_ai_output dead code
14. Make PermissionMiddleware functional

## LOW Priority Fixes
1. Remove TRANSCRIBED dead processing status
2. Fix __import__("os") → import os
3. Fix late imports inside function bodies
4. Remove duplicate celery/redis in requirements
5. Pin torch version in requirements
6. Fix WhisperModel caching strategy
7. Fix `type` field name shadowing built-in
