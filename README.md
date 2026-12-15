# Cloud-Based AI Code Generation and Execution System

A full-stack learning project that turns plain-English programming requests into editable source code and executes the code with custom standard input.

## Current backend capabilities

- Generate code with an Ollama-hosted coding model.
- Support Python, C, C++, and Java.
- Execute code through the Piston remote execution API (the application server does not run submitted source code directly).
- Pass standard input to programs using the `input` field.
- Return standard output, standard error, exit status, and execution duration.
- Save generated prompts and source code in SQLite history.
- Expose health and recent-history endpoints.
- Validate request sizes and language choices; apply anonymous API throttling.
- Configure secrets, model host, CORS origins, and execution service through environment variables.

## Architecture

- Frontend: React + Vite (maintained separately from this repository at present).
- Backend: Django 6 + Django REST Framework.
- Code generation: Ollama API with the `qwen2.5-coder:7b` model by default.
- Code execution: Piston API.
- Database: SQLite by default.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health/` | API health check |
| POST | `/api/generate/` | Generate code and save prompt history |
| POST | `/api/execute/` | Execute source code with standard input |
| GET | `/api/history/` | Return the latest 20 generated prompts |

### Generate request

```json
{
  "prompt": "Write a program that adds two numbers",
  "language": "python"
}
```

Successful response includes `generated_code` and `history_id`.

### Execute request

```json
{
  "code": "a = int(input())\nb = int(input())\nprint(a + b)",
  "language": "python",
  "input": "5\n7\n"
}
```

Response includes `output`, `error`, `exit_code`, and `execution_time`.

Supported language keys: `python`, `c`, `cpp`, `java`.

## Local setup

1. Create and activate a virtual environment.
2. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

3. Copy `.env.example` to `.env` and set a strong `DJANGO_SECRET_KEY`.
4. Start Ollama and pull the configured model:

   ```bash
   ollama pull qwen2.5-coder:7b
   ```

5. Apply migrations and start Django:

   ```bash
   python manage.py migrate
   python manage.py runserver
   ```

6. Check `http://127.0.0.1:8000/api/health/`.

For local development, the React app should call the backend at `http://127.0.0.1:8000/api/`. Configure the frontend origin in `CORS_ALLOWED_ORIGINS`.

## Deployment notes

- Set `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=False`, `DJANGO_ALLOWED_HOSTS`, and `CORS_ALLOWED_ORIGINS` in the hosting provider.
- Set `OLLAMA_HOST` to a reachable Ollama server. A local laptop's `localhost` is not reachable from a cloud host.
- The Piston execution API is an external dependency; its availability and usage limits are outside this project's control.
- SQLite is suitable for a small demo. Use PostgreSQL for a persistent production deployment.
- This is a portfolio/demo application, not a hardened multi-tenant code execution platform. Add authentication, persistent production storage, monitoring, and stronger abuse controls before public commercial use.

## Tests

Run:

```bash
python manage.py test
```
