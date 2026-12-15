from django.urls import path
from .views import execute_code, generate_code, health, history_list

urlpatterns = [
    path("health/", health, name="api-health"),
    path("generate/", generate_code, name="generate-code"),
    path("execute/", execute_code, name="execute-code"),
    path("history/", history_list, name="history-list"),
]
