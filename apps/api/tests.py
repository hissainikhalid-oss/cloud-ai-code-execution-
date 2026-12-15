from unittest.mock import Mock, patch

from django.test import TestCase
from rest_framework.test import APIClient

from apps.history.models import PromptHistory


class WorkspaceAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_health_endpoint(self):
        response = self.client.get("/api/health/")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["success"])

    def test_generate_rejects_empty_prompt(self):
        response = self.client.post("/api/generate/", {"prompt": " ", "language": "python"}, format="json")
        self.assertEqual(response.status_code, 400)

    def test_generate_saves_history(self):
        with patch("apps.api.views.llm_generate_code", return_value="print('hello')"):
            response = self.client.post(
                "/api/generate/",
                {"prompt": "Print hello", "language": "python"},
                format="json",
            )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["generated_code"], "print('hello')")
        self.assertEqual(PromptHistory.objects.count(), 1)

    def test_execute_rejects_empty_code(self):
        response = self.client.post("/api/execute/", {"code": "", "language": "python"}, format="json")
        self.assertEqual(response.status_code, 400)

    @patch("apps.api.views.requests.post")
    def test_execute_sends_stdin_and_returns_output(self, mock_post):
        mock_response = Mock()
        mock_response.json.return_value = {"run": {"stdout": "12\n", "stderr": "", "code": 0}}
        mock_response.raise_for_status.return_value = None
        mock_post.return_value = mock_response

        response = self.client.post(
            "/api/execute/",
            {"code": "a = int(input())\nb = int(input())\nprint(a + b)", "language": "python", "input": "5\n7\n"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["output"], "12\n")
        self.assertEqual(mock_post.call_args.kwargs["json"]["stdin"], "5\n7\n")
