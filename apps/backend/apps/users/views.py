import logging

from django.conf import settings
from rest_framework import serializers, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

logger = logging.getLogger(__name__)

from .models import User
from .serializers import LoginSerializer, RegisterSerializer, UserSerializer


def _set_refresh_cookie(response, refresh):
    response.set_cookie(
        key="refresh_token",
        value=str(refresh),
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite="Lax",
        max_age=7 * 24 * 60 * 60,
        path="/",
    )


def _build_auth_response(user, status_code=status.HTTP_201_CREATED):
    refresh = RefreshToken.for_user(user)
    access = str(refresh.access_token)
    data = {"user": UserSerializer(user).data, "access": access}
    response = Response({"success": True, "data": data, "error": None}, status=status_code)
    _set_refresh_cookie(response, refresh)
    return response


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return _build_auth_response(user)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={"request": request})
        if not serializer.is_valid():
            logger.warning("AUTH_FAILURE login_failed email=%s", request.data.get("email"))
            raise serializers.ValidationError(serializer.errors)
        user = serializer.validated_data["user"]
        logger.info("AUTH_SUCCESS login email=%s", user.email)
        refresh = RefreshToken.for_user(user)
        access = str(refresh.access_token)
        data = {"user": UserSerializer(user).data, "access": access}
        response = Response({"success": True, "data": data, "error": None})
        _set_refresh_cookie(response, refresh)
        return response


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        response = Response({"success": True, "data": None, "error": None})
        token = request.COOKIES.get("refresh_token")
        if token:
            try:
                refresh = RefreshToken(token)
                refresh.blacklist()
            except Exception:
                logger.warning("Failed to blacklist refresh token on logout", exc_info=True)
        response.delete_cookie("refresh_token", path="/")
        return response


class RefreshView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        token = request.COOKIES.get("refresh_token")
        if not token:
            logger.warning("AUTH_FAILURE no_refresh_token")
            return Response(
                {"success": False, "data": None, "error": {"code": "NO_REFRESH_TOKEN", "message": "No refresh token provided"}},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        try:
            refresh = RefreshToken(token)
            user = User.objects.get(pk=refresh.payload.get("user_id"))
            response = _build_auth_response(user, status_code=status.HTTP_200_OK)
            return response
        except Exception:
            logger.warning("AUTH_FAILURE invalid_refresh_token")
            return Response(
                {"success": False, "data": None, "error": {"code": "INVALID_TOKEN", "message": "Invalid or expired refresh token"}},
                status=status.HTTP_401_UNAUTHORIZED,
            )


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        data = UserSerializer(request.user).data
        return Response({"success": True, "data": data, "error": None})


class UserListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from django.core.paginator import Paginator
        page = int(request.query_params.get("page", 1))
        page_size = int(request.query_params.get("page_size", 20))
        users = User.objects.filter(is_active=True).order_by("email")
        paginator = Paginator(users, page_size)
        page_obj = paginator.get_page(page)
        serializer = UserSerializer(page_obj.object_list, many=True)
        return Response(
            {
                "success": True,
                "data": {
                    "results": serializer.data,
                    "count": paginator.count,
                    "page": page,
                    "total_pages": paginator.num_pages,
                },
                "error": None,
            }
        )
