from unittest.mock import patch

from django.test import TestCase
from rest_framework.test import APIClient

from apps.history.models import PromptHistory


class APITests(TestCase):

    def setUp(self):
        self.client = APIClient()

    @patch("apps.api.views.process_prompt")
    def test_generate_code_success(self, mock_process_prompt):
        mock_process_prompt.return_value = {
            "success": True,
            "intent": "code_generation",
            "generated_code": "print('Hello')",
        }

        response = self.client.post(
            "/api/generate/",
            {
                "prompt": "Write a Python hello world program",
                "language": "python",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["success"])
        self.assertEqual(
            response.data["generated_code"],
            "print('Hello')",
        )
        self.assertIn("history_id", response.data)
        self.assertEqual(PromptHistory.objects.count(), 1)

    @patch("apps.api.views.process_prompt")
    def test_generate_explanation_does_not_create_history(
        self, mock_process_prompt
    ):
        mock_process_prompt.return_value = {
            "success": True,
            "intent": "explanation",
            "answer": "Python is a programming language.",
        }

        response = self.client.post(
            "/api/generate/",
            {
                "prompt": "Explain Python",
                "language": "python",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["intent"], "explanation")
        self.assertEqual(PromptHistory.objects.count(), 0)

    def test_generate_code_rejects_empty_prompt(self):
        response = self.client.post(
            "/api/generate/",
            {
                "prompt": "   ",
                "language": "python",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(response.data["success"])

    @patch("apps.api.views.run_code")
    def test_execute_code_success(self, mock_run_code):
        mock_run_code.return_value = {
            "success": True,
            "output": "Hello",
            "error": "",
            "execution_time": 0.1,
        }

        response = self.client.post(
            "/api/execute/",
            {
                "code": "print('Hello')",
                "language": "python",
                "input": "",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["success"])
        self.assertEqual(response.data["output"], "Hello")

    def test_execute_code_rejects_empty_code(self):
        response = self.client.post(
            "/api/execute/",
            {
                "code": "   ",
                "language": "python",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(response.data["success"])

    @patch("apps.api.views.run_code")
    def test_execute_code_updates_history(self, mock_run_code):
        history = PromptHistory.objects.create(
            user=None,
            prompt="Print hello",
            language="python",
            generated_code="print('Hello')",
        )

        mock_run_code.return_value = {
            "success": True,
            "output": "Hello",
            "error": "",
            "execution_time": 0.1,
        }

        response = self.client.post(
            "/api/execute/",
            {
                "code": "print('Hello')",
                "language": "python",
                "history_id": history.id,
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        history.refresh_from_db()
        self.assertEqual(history.output, "Hello")
        self.assertEqual(history.error, "")

    def test_prompt_history_returns_records(self):
        PromptHistory.objects.create(
            user=None,
            prompt="Print hello",
            language="python",
            generated_code="print('Hello')",
            output="Hello",
        )

        response = self.client.get("/api/history/")

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["success"])
        self.assertEqual(len(response.data["history"]), 1)
        self.assertEqual(
            response.data["history"][0]["output"],
            "Hello",
        )

    @patch("apps.api.views.process_code_action")
    def test_code_assistant_success(self, mock_process_code_action):
        mock_process_code_action.return_value = "This code prints Hello."

        response = self.client.post(
            "/api/assistant/",
            {
                "action": "explain",
                "code": "print('Hello')",
                "language": "python",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["success"])
        self.assertEqual(
            response.data["result"],
            "This code prints Hello.",
        )

    @patch("apps.api.views.process_code_action")
    def test_code_assistant_invalid_action(
        self, mock_process_code_action
    ):
        mock_process_code_action.side_effect = ValueError(
            "Unsupported action."
        )

        response = self.client.post(
            "/api/assistant/",
            {
                "action": "invalid",
                "code": "print('Hello')",
                "language": "python",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(response.data["success"])

    @patch("apps.api.views.process_code_action")
    def test_code_assistant_service_unavailable(
        self, mock_process_code_action
    ):
        mock_process_code_action.side_effect = RuntimeError(
            "AI service unavailable"
        )

        response = self.client.post(
            "/api/assistant/",
            {
                "action": "explain",
                "code": "print('Hello')",
                "language": "python",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 503)
        self.assertFalse(response.data["success"])