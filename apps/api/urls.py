from django.urls import path
from .views import generate_code, execute_code, code_assistant, prompt_history

urlpatterns = [
    path("generate/", generate_code, name="generate-code"),
    path("execute/", execute_code, name="execute-code"),
    path("assistant/", code_assistant, name="code-assistant"),
    path("history/", prompt_history, name="prompt-history"),
]
