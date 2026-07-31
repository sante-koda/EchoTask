from django.test import override_settings
from rest_framework.test import APITestCase, APIClient

from apps.integrations.models import ConnectedAccount
from apps.users.models import User


@override_settings(
    GOOGLE_CLIENT_ID="test-client-id",
    GOOGLE_CLIENT_SECRET="test-client-secret",
    GOOGLE_REDIRECT_URI="http://testserver/api/v1/integrations/google/callback/",
)
class IntegrationAPITest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="test@example.com",
            password="testpass123",
            first_name="Test",
            last_name="User",
        )
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)

    def test_integration_list_unauthenticated(self):
        self.client.force_authenticate(user=None)
        resp = self.client.get("/api/v1/integrations/")
        self.assertEqual(resp.status_code, 401)

    def test_integration_list_returns_google_status(self):
        resp = self.client.get("/api/v1/integrations/")
        self.assertEqual(resp.status_code, 200)
        self.assertTrue(resp.data["success"])
        self.assertEqual(len(resp.data["data"]), 1)
        self.assertEqual(resp.data["data"][0]["provider"], "google")
        self.assertFalse(resp.data["data"][0]["connected"])

    def test_integration_list_shows_connected_when_active(self):
        ConnectedAccount.objects.create(
            user=self.user,
            provider=ConnectedAccount.Provider.GOOGLE,
            access_token="tok_123",
            refresh_token="ref_123",
            status=ConnectedAccount.Status.ACTIVE,
        )
        resp = self.client.get("/api/v1/integrations/")
        self.assertTrue(resp.data["data"][0]["connected"])

    def test_integration_list_never_exposes_tokens(self):
        ConnectedAccount.objects.create(
            user=self.user,
            provider=ConnectedAccount.Provider.GOOGLE,
            access_token="secret_access",
            refresh_token="secret_refresh",
            status=ConnectedAccount.Status.ACTIVE,
        )
        resp = self.client.get("/api/v1/integrations/")
        data_str = str(resp.data)
        self.assertNotIn("secret_access", data_str)
        self.assertNotIn("secret_refresh", data_str)
        self.assertNotIn("access_token", data_str)
        self.assertNotIn("refresh_token", data_str)

    def test_google_connect_returns_auth_url(self):
        resp = self.client.get("/api/v1/integrations/google/connect/")
        self.assertEqual(resp.status_code, 200)
        self.assertTrue(resp.data["success"])
        self.assertIn("auth_url", resp.data["data"])
        self.assertIn("accounts.google.com", resp.data["data"]["auth_url"])

    def test_google_connect_requires_auth(self):
        self.client.force_authenticate(user=None)
        resp = self.client.get("/api/v1/integrations/google/connect/")
        self.assertEqual(resp.status_code, 401)

    def test_google_callback_missing_params_redirects_with_error(self):
        resp = self.client.get("/api/v1/integrations/google/callback/")
        self.assertEqual(resp.status_code, 302)
        self.assertIn("error=missing_params", resp.url)

    def test_google_callback_error_param_redirects_with_error(self):
        resp = self.client.get(
            "/api/v1/integrations/google/callback/",
            {"error": "access_denied"},
        )
        self.assertEqual(resp.status_code, 302)
        self.assertIn("error=google_denied", resp.url)

    def test_google_callback_invalid_state_redirects_with_error(self):
        resp = self.client.get(
            "/api/v1/integrations/google/callback/",
            {"code": "abc", "state": "invalid"},
        )
        self.assertEqual(resp.status_code, 302)
        self.assertIn("error=invalid_state", resp.url)

    def test_disconnect_without_connection_returns_404(self):
        resp = self.client.post("/api/v1/integrations/google/disconnect/")
        self.assertEqual(resp.status_code, 404)

    def test_disconnect_requires_auth(self):
        self.client.force_authenticate(user=None)
        resp = self.client.post("/api/v1/integrations/google/disconnect/")
        self.assertEqual(resp.status_code, 401)

    def test_disconnect_sets_status_to_disconnected(self):
        ConnectedAccount.objects.create(
            user=self.user,
            provider=ConnectedAccount.Provider.GOOGLE,
            access_token="tok_123",
            refresh_token="ref_123",
            status=ConnectedAccount.Status.ACTIVE,
        )
        resp = self.client.post("/api/v1/integrations/google/disconnect/")
        self.assertEqual(resp.status_code, 200)
        self.assertTrue(resp.data["success"])
        self.assertFalse(resp.data["data"]["connected"])

        account = ConnectedAccount.objects.get(user=self.user, provider=ConnectedAccount.Provider.GOOGLE)
        self.assertEqual(account.status, ConnectedAccount.Status.DISCONNECTED)

    def test_user_ownership_token_isolation(self):
        other_user = User.objects.create_user(
            email="other@example.com",
            password="testpass456",
            first_name="Other",
            last_name="User",
        )
        ConnectedAccount.objects.create(
            user=other_user,
            provider=ConnectedAccount.Provider.GOOGLE,
            access_token="other_token",
            refresh_token="other_refresh",
            status=ConnectedAccount.Status.ACTIVE,
        )
        resp = self.client.get("/api/v1/integrations/")
        self.assertFalse(resp.data["data"][0]["connected"])
