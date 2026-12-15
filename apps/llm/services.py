import os

from ollama import Client


def generate_code(prompt: str, language: str) -> str:
    """Generate source code using the configured Ollama server."""
    host = os.getenv("OLLAMA_HOST", "http://localhost:11434")
    model = os.getenv("OLLAMA_MODEL", "qwen2.5-coder:7b")
    client = Client(host=host)

    response = client.chat(
        model=model,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are an expert software engineer. "
                    "Return only complete, runnable source code. "
                    "Do not explain the code or use Markdown fences. "
                    "Include input handling when the task requires it."
                ),
            },
            {
                "role": "user",
                "content": f"Write a {language} program for this request:\n{prompt}",
            },
        ],
    )

    code = response.message.content.strip()
    if code.startswith("```"):
        lines = code.splitlines()
        if lines and lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]
        code = "\n".join(lines).strip()
    if not code:
        raise RuntimeError("The model returned an empty response.")
    return code
