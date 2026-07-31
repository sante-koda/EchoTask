from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from services.search_service import SearchService


class SearchView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request: Request):
        query = request.query_params.get("q", "").strip()
        if not query:
            return Response(
                {
                    "success": True,
                    "data": {
                        "query": "",
                        "results": [],
                        "total": 0,
                        "page": 1,
                        "total_pages": 0,
                    },
                    "error": None,
                }
            )

        filters = self._build_filters(request)
        page = int(request.query_params.get("page", 1))

        result = SearchService.search(
            query=query,
            filters=filters,
            user=request.user,
            page=page,
        )

        return Response(
            {
                "success": True,
                "data": {
                    "query": query,
                    "results": result["results"],
                    "total": result["total"],
                    "page": result["page"],
                    "total_pages": result["total_pages"],
                },
                "error": None,
            }
        )

    def _build_filters(self, request: Request) -> dict:
        filters = {}

        type_param = request.query_params.get("type")
        if type_param and type_param != "all":
            filters["type"] = type_param

        date_from = request.query_params.get("date_from")
        date_to = request.query_params.get("date_to")
        if date_from:
            filters["date_from"] = date_from
        if date_to:
            filters["date_to"] = date_to

        date = request.query_params.get("date")
        if date:
            filters["date"] = date

        user_param = request.query_params.get("user")
        if user_param:
            filters["user"] = user_param

        status_param = request.query_params.get("status")
        if status_param:
            filters["status"] = status_param

        return filters
