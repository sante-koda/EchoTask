from django.conf import settings
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User
from .serializers import LoginSerializer, RegisterSerializer, UserSerializer


def _set_refresh_cookie(response, refresh):
    response.set_cookie(
        key="refresh_token",
        value=str(refresh),
        httponly=True,
        secure=not settings.DEBUG,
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
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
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
            return Response(
                {"success": False, "data": None, "error": {"code": "INVALID_TOKEN", "message": "Invalid or expired refresh token"}},
                status=status.HTTP_401_UNAUTHORIZED,
            )


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        data = UserSerializer(request.user).data
        return Response({"success": True, "data": data, "error": None})
