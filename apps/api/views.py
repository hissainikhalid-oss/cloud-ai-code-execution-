from rest_framework.decorators import api_view
from rest_framework.response import Response

from apps.executor.services import execute_python
from apps.history.models import PromptHistory
from apps.api.assistant import process_prompt
from apps.llm.code_tools import process_code_action


@api_view(["POST"])
def generate_code(request):
    prompt = request.data.get("prompt", "").strip()
    language = request.data.get("language", "python")

    if not prompt:
        return Response({"success": False, "error": "Enter a prompt first."}, status=400)

    result = process_prompt(prompt, language)

    if result.get("intent") == "code_generation":
        history = PromptHistory.objects.create(
            prompt=prompt,
            language=language,
            generated_code=result["generated_code"],
        )
        result["history_id"] = history.id
        result["message"] = "Prompt saved successfully!"

    return Response(result)


@api_view(["POST"])
def execute_code(request):
    code = request.data.get("code", "")
    language = request.data.get("language", "python")
    user_input = request.data.get("input", "")

    if not code.strip():
        return Response({"success": False, "error": "There is no code to execute."}, status=400)

    if language.lower() != "python":
        return Response({
            "success": False,
            "error": f"{language} execution is not supported yet."
        }, status=400)

    result = execute_python(code=code, user_input=user_input)
    return Response(result)


@api_view(["POST"])
def code_assistant(request):
    action = request.data.get("action", "")
    code = request.data.get("code", "")
    language = request.data.get("language", "python")
    error = request.data.get("error", "")

    try:
        result = process_code_action(action, code, language, error)
        return Response({"success": True, "action": action, "result": result})
    except ValueError as exc:
        return Response({"success": False, "error": str(exc)}, status=400)
    except Exception:
        return Response({
            "success": False,
            "error": "The AI assistant is temporarily unavailable. Check that the AI service is running."
        }, status=503)
