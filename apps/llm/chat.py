
from apps.llm.providers import generate_response


def general_chat(prompt: str) -> str:
    """
    Handle general conversations.
    """

    return generate_response(
        [
            {
                "role": "system",
                "content": "You are a helpful AI assistant.",
            },
            {
                "role": "user",
                "content": prompt,
            },
        ]
    )
