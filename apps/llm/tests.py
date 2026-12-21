import os
from unittest.mock import Mock, patch

from django.test import SimpleTestCase

from apps.llm.providers import generate_response


class AIProviderTests(SimpleTestCase):

    @patch("apps.llm.providers.Client")
    @patch.dict(os.environ, {
        "AI_PROVIDER": "ollama",
        "OLLAMA_MODEL": "qwen2.5-coder:7b",
        "OLLAMA_BASE_URL": "http://localhost:11434",
    })
    def test_ollama_provider(self, mock_client_class):
        mock_client = mock_client_class.return_value
        mock_client.chat.return_value.message.content = "Provider working"

        result = generate_response([
            {"role": "user", "content": "Test"}
        ])

        self.assertEqual(result, "Provider working")
        mock_client.chat.assert_called_once()

    @patch("apps.llm.providers.httpx.Client")
    @patch.dict(os.environ, {
        "AI_PROVIDER": "openai_compatible",
        "AI_API_KEY": "test-api-key",
        "AI_API_BASE_URL": "https://example.com/v1",
        "AI_MODEL": "test-model",
    })
    def test_hosted_provider(self, mock_httpx_client):
        mock_response = Mock()
        mock_response.json.return_value = {
            "choices": [
                {
                    "message": {
                        "content": "Hosted provider working"
                    }
                }
            ]
        }

        mock_http_client = mock_httpx_client.return_value.__enter__.return_value
        mock_http_client.post.return_value = mock_response

        result = generate_response([
            {"role": "user", "content": "Test"}
        ])

        self.assertEqual(result, "Hosted provider working")
        mock_http_client.post.assert_called_once()

    @patch.dict(os.environ, {
        "AI_PROVIDER": "invalid_provider"
    })
    def test_unsupported_provider(self):
        with self.assertRaises(ValueError):
            generate_response([
                {"role": "user", "content": "Test"}
            ])

    @patch.dict(os.environ, {
        "AI_PROVIDER": "openai_compatible",
        "AI_API_KEY": "",
        "AI_API_BASE_URL": "https://example.com/v1",
        "AI_MODEL": "test-model",
    })
    def test_hosted_provider_requires_api_key(self):
        with self.assertRaises(ValueError):
            generate_response([
                {"role": "user", "content": "Test"}
            ])