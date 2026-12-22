
import os

import httpx
from ollama import Client


def generate_response(messages: list[dict[str, str]]) -> str:
    """
    Send a chat request through the configured AI provider.
    """

    provider = os.getenv("AI_PROVIDER", "ollama").strip().lower()

    if provider == "ollama":
        return _ollama_response(messages)

    if provider == "openai_compatible":
        return _hosted_response(messages)

    raise ValueError(
        f"Unsupported AI provider: {provider}. "
        "Use 'ollama' or 'openai_compatible'."
    )


def _ollama_response(messages: list[dict[str, str]]) -> str:
    model = os.getenv("OLLAMA_MODEL", "qwen2.5-coder:7b")
    base_url = os.getenv(
        "OLLAMA_BASE_URL",
        "http://localhost:11434"
    )

    client = Client(host=base_url)

    response = client.chat(
        model=model,
        messages=messages,
    )

    return response.message.content.strip()



def _hosted_response(messages: list[dict[str, str]]) -> str:
    api_key = os.getenv("AI_API_KEY")
    base_url = os.getenv("AI_API_BASE_URL", "").rstrip("/")
    model = os.getenv("AI_MODEL")

    if not api_key:
        raise ValueError("AI_API_KEY is not configured.")

    if not base_url:
        raise ValueError("AI_API_BASE_URL is not configured.")

    if not model:
        raise ValueError("AI_MODEL is not configured.")

    url = f"{base_url}/chat/completions"

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    payload = {
        "model": model,
        "messages": messages,
        "tool_choice": "none",
    }

    with httpx.Client(timeout=120.0) as client:
        response = client.post(
            url,
            headers=headers,
            json=payload,
        )

        if response.status_code >= 400:
            print("Groq API Error Status:", response.status_code)
            print("Groq API Error Response:", response.text)
            response.raise_for_status()

    result = response.json()

    try:
        return result["choices"][0]["message"]["content"].strip()
    except (KeyError, IndexError, TypeError, AttributeError) as exc:
        raise ValueError(
            "The hosted AI provider returned an unexpected response."
        ) from exc
    