from django.db import connection
from django.db.models import Q

from apps.insights.models import AIInsight
from apps.meetings.models import Meeting, TranscriptSegment
from apps.tasks.models import Task


def _is_postgres():
    return connection.vendor == "postgresql"


class SearchService:
    RESULTS_PER_PAGE = 20

    @classmethod
    def search(cls, query, filters=None, user=None, page=1):
        if filters is None:
            filters = {}

        query = query.strip()

        results = []
        type_filter = filters.get("type")

        if not type_filter or type_filter == "meetings":
            results.extend(cls._search_meetings(query, filters, user))

        if not type_filter or type_filter == "transcripts":
            results.extend(cls._search_transcripts(query, filters, user))

        if not type_filter or type_filter == "tasks":
            results.extend(cls._search_tasks(query, filters, user))

        if not type_filter or type_filter in ("decisions", "risks", "questions", "insights"):
            results.extend(cls._search_insights(query, filters, user))

        results.sort(key=lambda r: r.get("confidence", 0), reverse=True)

        offset = (page - 1) * cls.RESULTS_PER_PAGE
        page_results = results[offset : offset + cls.RESULTS_PER_PAGE]

        return {
            "results": page_results,
            "total": len(results),
            "page": page,
            "total_pages": max(1, -(-len(results) // cls.RESULTS_PER_PAGE)),
        }

    @classmethod
    def _search_meetings(cls, query, filters, user):
        base_q = cls._get_accessible_meetings_q(user)
        date_q = cls._build_date_q(filters, "created_at")

        if _is_postgres():
            from django.contrib.postgres.search import SearchQuery, SearchRank, SearchVector, TrigramSimilarity
            search_vector = SearchVector("title", weight="A") + SearchVector(
                "description", weight="C"
            )
            search_query = SearchQuery(query, config="english")

            qs = (
                Meeting.objects.filter(base_q & date_q)
                .annotate(
                    search=search_vector,
                    rank=SearchRank(search_vector, search_query),
                    similarity=TrigramSimilarity("title", query)
                    + TrigramSimilarity("description", query),
                )
                .filter(Q(search=search_query) | Q(similarity__gt=0.1))
            )
        else:
            qs = Meeting.objects.filter(
                base_q & date_q & (Q(title__icontains=query) | Q(description__icontains=query))
            )

        if filters.get("user"):
            qs = qs.filter(
                Q(created_by_id=filters["user"])
                | Q(participants__id=filters["user"])
            )

        if _is_postgres():
            qs = qs.order_by("-rank", "-similarity")[: cls.RESULTS_PER_PAGE * 3]
        else:
            qs = qs[: cls.RESULTS_PER_PAGE * 3]

        confidence_key = "rank" if _is_postgres() else None

        return [
            {
                "type": "meeting",
                "id": str(m.id),
                "title": m.title,
                "description": m.description,
                "meeting_id": str(m.id),
                "created_at": m.created_at.isoformat(),
                "participants": list(m.participants.values_list("email", flat=True)),
                "confidence": float(getattr(m, confidence_key, 0) or 0) + float(getattr(m, "similarity", 0) or 0) if _is_postgres() else 0.5,
            }
            for m in qs
        ]

    @classmethod
    def _get_accessible_meetings_q(cls, user, prefix=""):
        if user.is_staff or user.is_superuser:
            return Q()
        p = f"{prefix}__" if prefix else ""
        return Q(**{f"{p}created_by": user}) | Q(**{f"{p}participants__id": user.pk})

    @classmethod
    def _search_transcripts(cls, query, filters, user):
        base_q = cls._get_accessible_meetings_q(user, prefix="transcript__meeting")
        date_q = cls._build_date_q(filters, "transcript__meeting__created_at")

        if _is_postgres():
            from django.contrib.postgres.search import SearchQuery, SearchRank, SearchVector, TrigramSimilarity
            search_vector = SearchVector("text", weight="B")
            search_query = SearchQuery(query, config="english")

            qs = (
                TranscriptSegment.objects.filter(
                    base_q & date_q,
                    transcript__meeting__isnull=False,
                )
                .annotate(
                    search=search_vector,
                    rank=SearchRank(search_vector, search_query),
                    similarity=TrigramSimilarity("text", query),
                )
                .filter(Q(search=search_query) | Q(similarity__gt=0.1))
                .select_related("transcript__meeting")
            )
        else:
            qs = TranscriptSegment.objects.filter(
                base_q & date_q,
                transcript__meeting__isnull=False,
                text__icontains=query,
            ).select_related("transcript__meeting")

        if filters.get("user"):
            qs = qs.filter(transcript__meeting__created_by_id=filters["user"])

        if _is_postgres():
            qs = qs.order_by("-rank", "-similarity")[: cls.RESULTS_PER_PAGE * 3]
        else:
            qs = qs[: cls.RESULTS_PER_PAGE * 3]

        return [
            {
                "type": "transcript",
                "id": str(ts.id),
                "title": ts.transcript.meeting.title if ts.transcript and ts.transcript.meeting else "Unknown Meeting",
                "text": ts.text,
                "speaker": ts.speaker_label,
                "timestamp": ts.start_time,
                "meeting_id": str(ts.transcript.meeting_id) if ts.transcript and ts.transcript.meeting else None,
                "transcript_segment_id": str(ts.id),
                "transcript_id": str(ts.transcript_id),
                "confidence": float(getattr(ts, "rank", 0) or 0) + float(getattr(ts, "similarity", 0) or 0) if _is_postgres() else 0.5,
            }
            for ts in qs
        ]

    @classmethod
    def _search_tasks(cls, query, filters, user):
        base_q = cls._get_accessible_meetings_q(user, prefix="meeting")
        date_q = cls._build_date_q(filters, "created_at")

        if _is_postgres():
            from django.contrib.postgres.search import SearchQuery, SearchRank, SearchVector, TrigramSimilarity
            search_vector = SearchVector("title", weight="A") + SearchVector(
                "description", weight="C"
            )
            search_query = SearchQuery(query, config="english")

            qs = (
                Task.objects.filter(base_q & date_q)
                .annotate(
                    search=search_vector,
                    rank=SearchRank(search_vector, search_query),
                    similarity=TrigramSimilarity("title", query)
                    + TrigramSimilarity("description", query),
                )
                .filter(Q(search=search_query) | Q(similarity__gt=0.1))
                .select_related("meeting", "assigned_user")
            )
        else:
            qs = Task.objects.filter(
                base_q & date_q & (Q(title__icontains=query) | Q(description__icontains=query))
            ).select_related("meeting", "assigned_user")

        if filters.get("user"):
            qs = qs.filter(
                Q(assigned_user_id=filters["user"])
                | Q(meeting__created_by_id=filters["user"])
            )

        if filters.get("status"):
            qs = qs.filter(status=filters["status"])

        if _is_postgres():
            qs = qs.order_by("-rank", "-similarity")[: cls.RESULTS_PER_PAGE * 3]
        else:
            qs = qs[: cls.RESULTS_PER_PAGE * 3]

        return [
            {
                "type": "task",
                "id": str(t.id),
                "title": t.title,
                "description": t.description,
                "status": t.status,
                "assigned_user": t.assigned_user_id,
                "assigned_user_name": t.assigned_user.get_full_name() if t.assigned_user else None,
                "deadline": t.deadline.isoformat() if t.deadline else None,
                "meeting_id": str(t.meeting_id),
                "transcript_segment_id": str(t.transcript_segment_id) if t.transcript_segment_id else None,
                "confidence": float(getattr(t, "rank", 0) or 0) + float(getattr(t, "similarity", 0) or 0) if _is_postgres() else 0.5,
            }
            for t in qs
        ]

    @classmethod
    def _search_insights(cls, query, filters, user):
        base_q = cls._get_accessible_meetings_q(user, prefix="meeting")
        date_q = cls._build_date_q(filters, "created_at")

        if _is_postgres():
            from django.contrib.postgres.search import SearchQuery, SearchRank, SearchVector, TrigramSimilarity
            search_vector = SearchVector("content", weight="A")
            search_query = SearchQuery(query, config="english")

            qs = (
                AIInsight.objects.filter(base_q & date_q)
                .annotate(
                    search=search_vector,
                    rank=SearchRank(search_vector, search_query),
                    similarity=TrigramSimilarity("content", query),
                )
                .filter(Q(search=search_query) | Q(similarity__gt=0.1))
                .select_related("meeting", "transcript_segment")
            )
        else:
            qs = AIInsight.objects.filter(
                base_q & date_q & Q(content__icontains=query)
            ).select_related("meeting", "transcript_segment")

        if filters.get("user"):
            qs = qs.filter(meeting__created_by_id=filters["user"])

        type_map = {
            "decisions": "decision",
            "risks": "risk",
            "questions": "question",
        }
        insight_type = filters.get("type")
        if insight_type and insight_type in type_map:
            qs = qs.filter(type=type_map[insight_type])

        if _is_postgres():
            qs = qs.order_by("-rank", "-similarity")[: cls.RESULTS_PER_PAGE * 3]
        else:
            qs = qs[: cls.RESULTS_PER_PAGE * 3]

        return [
            {
                "type": f"insight_{insight.type}",
                "id": str(insight.id),
                "title": f"{insight.get_type_display()}: {insight.content[:100]}",
                "content": insight.content,
                "insight_type": insight.type,
                "confidence_score": insight.confidence_score,
                "meeting_id": str(insight.meeting_id),
                "transcript_segment_id": str(insight.transcript_segment_id) if insight.transcript_segment_id else None,
                "confidence": float(getattr(insight, "rank", 0) or 0) + float(getattr(insight, "similarity", 0) or 0) + (insight.confidence_score or 0) * 0.5 if _is_postgres() else (insight.confidence_score or 0.5),
            }
            for insight in qs
        ]

    @classmethod
    def _build_date_q(cls, filters, field):
        from django.utils import timezone
        from datetime import timedelta

        q = Q()
        date_from = filters.get("date_from")
        date_to = filters.get("date_to")

        if date_from:
            q &= Q(**{f"{field}__gte": date_from})
        if date_to:
            q &= Q(**{f"{field}__lte": date_to})

        if not date_from and not date_to:
            date_filter = filters.get("date")
            if date_filter == "today":
                q &= Q(
                    **{
                        f"{field}__gte": timezone.now().replace(
                            hour=0, minute=0, second=0, microsecond=0
                        )
                    }
                )
            elif date_filter == "last_7_days":
                q &= Q(
                    **{f"{field}__gte": timezone.now() - timedelta(days=7)}
                )
            elif date_filter == "last_month":
                q &= Q(
                    **{f"{field}__gte": timezone.now() - timedelta(days=30)}
                )

        return q
