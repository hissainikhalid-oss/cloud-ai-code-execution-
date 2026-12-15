from django.urls import path
from .views import generate_code, execute_code, code_assistant

urlpatterns = [
    path("generate/", generate_code, name="generate-code"),
    path("execute/", execute_code, name="execute-code"),
    path("assistant/", code_assistant, name="code-assistant"),
]
