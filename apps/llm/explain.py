
from apps.llm.providers import generate_response


def explain_topic(prompt: str) -> str:
    """
    Explain programming concepts clearly.
    """

    return generate_response(
        [
            {
                "role": "system",
                "content": (
                    "You are an expert programming instructor.\n"
                    "Explain concepts clearly with simple examples.\n"
                    "Do not generate code unless necessary."
                ),
            },
            {
                "role": "user",
                "content": prompt,
            },
        ]
    )
