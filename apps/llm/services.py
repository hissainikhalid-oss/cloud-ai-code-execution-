
import re

from apps.llm.providers import generate_response


def generate_code(prompt: str, language: str) -> str:
    """
    Generate clean source code using the configured AI provider.
    """

    response = generate_response(
        [
            {
                "role": "system",
                "content": (
                    "You are an expert software engineer.\n"
                    "Return ONLY valid source code.\n"
                    "Do not write the programming language name "
                    "before the source code.\n"
                    "Do not explain anything.\n"
                    "Do not use markdown.\n"
                    "Do not wrap the code inside triple backticks."
                ),
            },
            {
                "role": "user",
                "content": f"Write a {language} program.\n\n{prompt}",
            },
        ]
    )

    code = response.strip()

    code = re.sub(
        r"^```[a-zA-Z0-9+#]*\s*\n?",
        "",
        code
    )
    code = re.sub(r"\n?```\s*$", "", code)

    language_labels = {
        "python": r"python",
        "c": r"c",
        "cpp": r"cpp|c\+\+",
        "java": r"java",
    }

    label_pattern = language_labels.get(language.lower())

    if label_pattern:
        code = re.sub(
            rf"^\s*(?:{label_pattern})\s*\n",
            "",
            code,
            count=1,
            flags=re.IGNORECASE,
        )

    return code.strip()