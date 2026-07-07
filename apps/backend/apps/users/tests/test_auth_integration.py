import uuid

from rest_framework.test import APITestCase, APIClient


class AuthIntegrationTest(APITestCase):
    """Integration tests for the auth flow: register -> login -> refresh -> me."""

    def test_register_login_refresh_me(self):
        email = f"perm-{uuid.uuid4().hex[:8]}@example.com"
        password = "PermTest123!"

        # Register
        register_resp = self.client.post(
            "/api/auth/register/",
            {
                "email": email,
                "password": password,
                "password_confirm": password,
                "first_name": "Perm",
                "last_name": "Test",
            },
            format="json",
        )
        self.assertEqual(register_resp.status_code, 201)
        self.assertIn("refresh_token", register_resp.cookies)

        # Login
        login_resp = self.client.post(
            "/api/auth/login/",
            {"email": email, "password": password},
            format="json",
        )
        self.assertEqual(login_resp.status_code, 200)
        self.assertIn("refresh_token", login_resp.cookies)

        # Place refresh cookie on client
        refresh_cookie = login_resp.cookies.get("refresh_token")
        self.client.cookies["refresh_token"] = refresh_cookie.value

        # Refresh
        refresh_resp = self.client.post("/api/auth/refresh/", format="json")
        self.assertEqual(refresh_resp.status_code, 200)
        self.assertIn("data", refresh_resp.data)
        access = refresh_resp.data["data"]["access"]
        self.assertIsInstance(access, str)

        # Use access token to call /me/
        authed = APIClient()
        authed.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        me_resp = authed.get("/api/auth/me/")
        self.assertEqual(me_resp.status_code, 200)
        self.assertIn("data", me_resp.data)
        self.assertEqual(me_resp.data["data"]["email"], email.lower())
