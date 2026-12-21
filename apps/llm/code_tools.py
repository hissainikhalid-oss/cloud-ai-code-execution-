
from apps.llm.providers import generate_response


ACTIONS = {
    "explain": (
        "Explain the supplied source code in clear, beginner-friendly language. "
        "Describe its overall purpose, important sections, and how the logic works. "
        "Use concise headings and examples where useful."
    ),
    "improve": (
        "Improve the supplied source code for readability, maintainability, and efficiency. "
        "Preserve its intended behavior. Return ONLY the complete revised source code, "
        "without Markdown fences or an introductory explanation."
    ),
    "debug": (
        "Review the supplied source code and execution error. Identify the likely cause, "
        "explain the correction, then return the complete corrected source code. "
        "Use the heading 'Corrected code' before the code."
    ),
}


def process_code_action(
    action: str,
    code: str,
    language: str,
    error: str = ""
) -> str:
    if action not in ACTIONS:
        raise ValueError("Unsupported code assistant action.")

    if not code.strip():
        raise ValueError("Add code to the editor before using the AI assistant.")

    user_message = f"Programming language: {language}\n\nSource code:\n{code}"

    if action == "debug":
        user_message += (
            f"\n\nExecution error:\n"
            f"{error or 'No error message provided.'}"
        )

    return generate_response(
        [
            {
                "role": "system",
                "content": (
                    "You are an expert programming assistant. "
                    + ACTIONS[action]
                ),
            },
            {
                "role": "user",
                "content": user_message,
            },
        ]
    )
