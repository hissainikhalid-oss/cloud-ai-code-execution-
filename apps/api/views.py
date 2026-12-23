from rest_framework.decorators import api_view
from rest_framework.response import Response

from apps.executor.services import execute_code as run_code
from apps.history.models import PromptHistory
from apps.api.assistant import process_prompt
from apps.llm.code_tools import process_code_action
import logging

logger = logging.getLogger(__name__)

def history_queryset_for_user(user):
    if user.is_authenticated:
        return PromptHistory.objects.filter(user=user)
    return PromptHistory.objects.filter(user__isnull=True)


@api_view(["POST"])
def generate_code(request):
    prompt = request.data.get("prompt", "").strip()
    language = request.data.get("language", "python")

    if not prompt:
        return Response(
            {"success": False, "error": "Enter a prompt first."},
            status=400
        )

    try:
        result = process_prompt(prompt, language)

        if result.get("intent") == "code_generation":
            history = PromptHistory.objects.create(
                user=request.user if request.user.is_authenticated else None,
                prompt=prompt,
                language=language,
                generated_code=result["generated_code"],
            )
            result["history_id"] = history.id
            result["message"] = "Prompt saved successfully!"

        return Response(result)

    except Exception:
        logger.exception("Code generation failed")

        return Response(
            {
                "success": False,
                "error": "Generation failed. Please try again."
            },
            status=500
        )

@api_view(["GET"])
def prompt_history(request):
    records = history_queryset_for_user(request.user).order_by("-created_at")[:30]
    data = [
        {
            "id": item.id,
            "prompt": item.prompt,
            "language": item.language,
            "generated_code": item.generated_code,
            "output": item.output,
            "error": item.error,
            "created_at": item.created_at.isoformat(),
        }
        for item in records
    ]
    return Response({"success": True, "history": data})


@api_view(["POST"])
def execute_code(request):
    code = request.data.get("code", "")
    language = request.data.get("language", "python")
    user_input = request.data.get("input", "")

    if not code.strip():
        return Response({
            "success": False,
            "error": "There is no code to execute."
        }, status=400)

    result = run_code(
        code=code,
        language=language,
        user_input=user_input
    )

    history_id = request.data.get("history_id")

    if history_id:
        history = history_queryset_for_user(request.user).filter(
            id=history_id
        ).first()

        if history:
            history.output = result.get("output", "")
            history.error = result.get("error", "")
            history.save(update_fields=["output", "error"])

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
        logger.exception("Code assistant failed")
        return Response({
            "success": False,
            "error": "The AI assistant is temporarily unavailable. Check that the AI service is running."
        }, status=503)
