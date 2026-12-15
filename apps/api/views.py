import logging
import time

import requests
from django.conf import settings
from rest_framework import status
from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from apps.history.models import PromptHistory
from apps.llm.services import generate_code as llm_generate_code

logger = logging.getLogger(__name__)

LANGUAGES = {
    "python": "3.10.0",
    "c": "10.2.0",
    "cpp": "10.2.0",
    "java": "15.0.2",
}


class GenerateThrottle(AnonRateThrottle):
    rate = "10/hour"


class ExecuteThrottle(AnonRateThrottle):
    rate = "20/hour"


@api_view(["GET"])
def health(request):
    return Response({"success": True, "service": "AI Code Workspace API"})


@api_view(["POST"])
@throttle_classes([GenerateThrottle])
def generate_code(request):
    prompt = request.data.get("prompt")
    language = request.data.get("language", "python")

    if not isinstance(prompt, str) or not prompt.strip():
        return Response({"success": False, "error": "Please enter a program description."}, status=status.HTTP_400_BAD_REQUEST)
    if len(prompt) > 4000:
        return Response({"success": False, "error": "Prompt must be 4,000 characters or fewer."}, status=status.HTTP_400_BAD_REQUEST)
    if not isinstance(language, str) or language not in LANGUAGES:
        return Response({"success": False, "error": "Unsupported language. Choose Python, C, C++, or Java."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        generated_code = llm_generate_code(prompt=prompt.strip(), language=language)
    except Exception as exc:
        logger.exception("Code generation failed")
        return Response({
            "success": False,
            "error": "Code generation is temporarily unavailable. Check the Ollama service and model configuration.",
            "detail": str(exc) if settings.DEBUG else None,
        }, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    history = PromptHistory.objects.create(
        prompt=prompt.strip(),
        language=language,
        generated_code=generated_code,
    )
    return Response({
        "success": True,
        "history_id": history.id,
        "prompt": prompt.strip(),
        "language": language,
        "generated_code": generated_code,
    })


@api_view(["POST"])
@throttle_classes([ExecuteThrottle])
def execute_code(request):
    code = request.data.get("code")
    language = request.data.get("language", "python")
    program_input = request.data.get("input", "")

    if not isinstance(code, str) or not code.strip():
        return Response({"success": False, "error": "There is no code to execute."}, status=status.HTTP_400_BAD_REQUEST)
    if len(code) > 20000:
        return Response({"success": False, "error": "Code must be 20,000 characters or fewer."}, status=status.HTTP_400_BAD_REQUEST)
    if not isinstance(language, str) or language not in LANGUAGES:
        return Response({"success": False, "error": "Unsupported language."}, status=status.HTTP_400_BAD_REQUEST)
    if not isinstance(program_input, str) or len(program_input) > 10000:
        return Response({"success": False, "error": "Program input must be text and no more than 10,000 characters."}, status=status.HTTP_400_BAD_REQUEST)

    payload = {
        "language": language,
        "version": LANGUAGES[language],
        "files": [{"name": "Main" + {"python": ".py", "c": ".c", "cpp": ".cpp", "java": ".java"}[language], "content": code}],
        "stdin": program_input,
        "run_timeout": 5000,
        "compile_timeout": 10000,
    }

    started = time.monotonic()
    try:
        response = requests.post(
            settings.CODE_EXECUTION_URL,
            json=payload,
            timeout=(5, 20),
            headers={"Content-Type": "application/json"},
        )
        response.raise_for_status()
        result = response.json()
    except requests.Timeout:
        return Response({"success": False, "output": "", "error": "Execution service timed out. Please try again."}, status=status.HTTP_504_GATEWAY_TIMEOUT)
    except (requests.RequestException, ValueError):
        logger.exception("Remote code execution service failed")
        return Response({"success": False, "output": "", "error": "The code execution service is currently unavailable."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    compile_result = result.get("compile") or {}
    run_result = result.get("run") or {}
    output = run_result.get("stdout", "") or ""
    error = "\n".join(part for part in [
        compile_result.get("stderr", ""),
        run_result.get("stderr", ""),
    ] if part).strip()
    if compile_result.get("code") not in (None, 0):
        error = error or "Compilation failed."
    if run_result.get("code") not in (None, 0):
        error = error or f"Program exited with status {run_result.get('code')}."

    return Response({
        "success": not bool(error),
        "output": output,
        "error": error,
        "execution_time": round(time.monotonic() - started, 3),
        "exit_code": run_result.get("code"),
    })


@api_view(["GET"])
def history_list(request):
    records = PromptHistory.objects.order_by("-created_at")[:20]
    return Response({
        "success": True,
        "history": [{
            "id": item.id,
            "prompt": item.prompt,
            "language": item.language,
            "generated_code": item.generated_code,
            "output": item.output,
            "error": item.error,
            "created_at": item.created_at,
        } for item in records],
    })
