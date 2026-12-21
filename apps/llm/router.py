
from apps.llm.providers import generate_response


def classify_intent(prompt: str) -> str:
    """
    Classify the user's prompt into one of three intents.
    """

    response = generate_response(
        [
            {
                "role": "system",
                "content": (
                    "You are an intent classifier.\n"
                    "Respond with ONLY one of these words:\n"
                    "- code_generation\n"
                    "- explanation\n"
                    "- general_chat"
                ),
            },
            {
                "role": "user",
                "content": prompt,
            },
        ]
    )

    return response.strip().lower()
