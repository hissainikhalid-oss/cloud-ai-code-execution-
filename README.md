# Cloud-Based AI Code Generation and Execution System

A full-stack web application that uses a large language model (LLM) to interpret natural-language prompts, generate source code, explain or discuss prompts, and run programs in an online coding workspace.

The application currently supports **Python, Java, C++, and C**. It combines a React frontend, a Django REST API, configurable AI providers, a server-side code execution service, and persistent prompt history.

## Live application

- **Frontend:** https://cloud-ai-code-execution-frontend.onrender.com/
- **Backend API:** https://cloud-ai-code-execution-api.onrender.com/
- **Repository:** https://github.com/hissainikhalid-oss/cloud-ai-code-execution-

> The hosted services use Render. Free-tier services may take time to wake up after a period of inactivity.

## Contents

- [Features](#features)
- [Supported languages](#supported-languages)
- [Technology stack](#technology-stack)
- [System architecture](#system-architecture)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [API reference](#api-reference)
- [Run locally](#run-locally)
- [Environment variables](#environment-variables)
- [Docker and deployment](#docker-and-deployment)
- [Execution model and security](#execution-model-and-security)
- [Current limitations](#current-limitations)

## Features

### AI-assisted coding
- Accepts natural-language prompts and classifies the user's intent.
- Generates code for the selected supported language.
- Separates code-generation prompts from explanation and general-chat prompts.
- Uses a configurable LLM provider rather than hard-coding the application to one provider.

### Code editor and execution
- Provides an in-browser code editor powered by Monaco Editor.
- Accepts custom standard input for programs that use input operations.
- Compiles and executes C, C++, and Java programs on the backend.
- Executes Python programs on the backend.
- Returns standard output, error output, execution status, and execution time.
- Applies compilation and execution time limits.

### AI code assistant
The assistant accepts source code and a selected action:
- **Explain:** describes the purpose, structure, and logic of the code.
- **Improve:** requests a revised version with improved readability, maintainability, or efficiency while preserving intended behavior.
- **Debug:** reviews source code together with an execution error and suggests a correction.

### Prompt and execution history
- Stores generated-code prompts and their selected language.
- Stores execution output and error information when an execution is associated with a saved history record.
- Provides a history API, returning the latest 30 records for the current user context.

## Supported languages

| Language | Runtime / compiler | Execution approach |
|---|---|---|
| Python | Python 3 | Run source file with the Python interpreter |
| Java | OpenJDK 17 (deployment image) | Compile with `javac`, then run with `java` |
| C++ | GNU G++ | Compile with `g++`, then run the executable |
| C | GNU GCC | Compile with `gcc`, then run the executable |

Only these four languages are currently implemented. Other languages are not supported by the execution service.

## Technology stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | Component-based user interface |
| JavaScript (ES modules) | Frontend application logic |
| Vite 8 | Development server and production build tooling |
| Monaco Editor React | In-browser source-code editor |
| Axios | HTTP requests to the Django API |
| React Router 7 | Client-side routing |
| CSS | Layout, styling, and interface presentation |
| ESLint | JavaScript/React code linting |

### Backend

| Technology | Purpose |
|---|---|
| Python 3.12 | Backend programming language |
| Django 6 | Backend web framework |
| Django REST Framework | REST API endpoints and request/response handling |
| HTTPX | HTTP client for hosted AI-provider requests |
| Ollama Python client | Local Ollama provider integration |
| Gunicorn | Production WSGI application server |
| WhiteNoise | Static-file serving in Django deployment |
| python-dotenv | Loading local environment variables |
| dj-database-url | Database configuration from a URL |
| psycopg | PostgreSQL database adapter |

### AI / LLM integration

| Technology / service | Purpose |
|---|---|
| Groq API | Hosted LLM inference in the deployed configuration |
| OpenAI-compatible Chat Completions API | Common request format used by the hosted provider integration |
| `openai/gpt-oss-20b` | Model configured for the current Render deployment |
| Ollama | Alternative local model runtime for development |
| `qwen2.5-coder:7b` | Default model name used by the local Ollama provider |

The backend selects the provider using the `AI_PROVIDER` environment variable. The current Render configuration uses `openai_compatible` with Groq. Local development can use Ollama by setting `AI_PROVIDER=ollama` and ensuring the model is available locally.

### Code execution and infrastructure

| Technology | Purpose |
|---|---|
| Docker | Reproducible backend runtime image |
| Debian Bookworm | Base operating-system image |
| OpenJDK 17 | Java compiler and runtime in the backend image |
| GCC | C compiler in the backend image |
| G++ | C++ compiler in the backend image |
| SQLite | Default local database when `DATABASE_URL` is not set |
| PostgreSQL | Hosted database configured through Render |
| Render | Frontend, backend, and database hosting |
| Git and GitHub | Version control and source-code hosting |

## System architecture

```mermaid
flowchart TD
    A[User] --> B[React + Vite frontend]
    B --> C[Monaco code editor / prompt / input]
    C --> D[Django REST API]
    D --> E{Requested operation}
    E -->|Generate| F[Intent router]
    F --> G[AI provider layer]
    G --> H[Groq hosted API or Ollama]
    H --> I[Generated response]
    E -->|Explain / Improve / Debug| J[AI code assistant]
    J --> G
    E -->|Execute| K[Execution service]
    K --> L[Python interpreter]
    K --> M[GCC / G++ / Java compiler]
    L --> N[Execution result]
    M --> N
    D --> O[(SQLite / PostgreSQL history)]
    I --> B
    N --> B
```

### Main backend responsibilities

- `apps/api`: REST endpoints that connect frontend requests to application services.
- `apps/llm`: intent routing, provider selection, and AI code-assistant actions.
- `apps/executor`: language-specific compilation and execution.
- `apps/history`: prompt and execution-history data model.
- `apps/accounts`: account-related Django application code.

## How it works

### 1. Prompt processing and generation

1. The user enters a natural-language prompt and selects a language.
2. The frontend sends the prompt and language to the generation endpoint.
3. The backend's intent router asks the configured LLM to classify the request as `code_generation`, `explanation`, or `general_chat`.
4. The application handles the selected intent and returns the AI response.
5. When code is generated, the prompt, language, and generated source are saved in history.

### 2. Code execution

1. The frontend sends the source code, language, and optional standard input.
2. The execution service selects the corresponding interpreter or compiler.
3. Compiled languages are compiled before the executable is run.
4. The backend captures standard output and standard error and measures elapsed time.
5. The API returns the execution result to the frontend.

Current limits in the executor are **10 seconds for program execution** and **20 seconds for compilation**.

### 3. AI code assistant

The frontend sends the selected action, source code, language, and (for debugging) an optional error message to the assistant endpoint. The backend builds an action-specific LLM prompt and returns the assistant's response.

## Project structure

The repository is organized into a Django backend and a Vite frontend.

```text
cloud-ai-code-execution-/
├── apps/
│   ├── accounts/          # Account-related application
│   ├── api/                # REST API views and URL routes
│   ├── executor/           # Python, C, C++, and Java execution
│   ├── history/             # Prompt and execution history
│   └── llm/                 # Intent router and AI provider integration
├── config/
│   ├── settings.py          # Django settings
│   ├── urls.py              # Root URL configuration
│   └── wsgi.py              # WSGI entry point
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable interface components
│   │   ├── context/         # Frontend context/state
│   │   ├── pages/           # Application pages
│   │   ├── services/        # API communication
│   │   └── styles/          # Stylesheets
│   ├── package.json
│   └── vite.config.js
├── Dockerfile               # Backend image and language toolchains
├── render.yaml              # Render service and database configuration
├── requirements.txt         # Python dependencies
└── README.md
```

## API reference

The backend API is served under `/api/`. The examples below use the deployed backend URL; for local development, replace it with `http://127.0.0.1:8000`.

### Generate / process a prompt

```http
POST /api/generate/
Content-Type: application/json
```

Example request:

```json
{
  "prompt": "Write a Python program to check whether a number is prime.",
  "language": "python"
}
```

The endpoint processes the prompt using the intent router and AI service. Generated-code prompts are stored in history.

### Execute code

```http
POST /api/execute/
Content-Type: application/json
```

Example request:

```json
{
  "code": "name = input()\nprint('Hello', name)",
  "language": "python",
  "input": "Khalid"
}
```

Optional field:
- `history_id`: associates the execution result with an existing history record when that record belongs to the current user context.

The response includes `success`, `output`, `error`, and `execution_time`.

### AI code assistant

```http
POST /api/assistant/
Content-Type: application/json
```

Example request:

```json
{
  "action": "explain",
  "code": "for i in range(5):\n    print(i)",
  "language": "python"
}
```

Supported `action` values:
- `explain`
- `improve`
- `debug`

For `debug`, include the error text when available:

```json
{
  "action": "debug",
  "code": "print(total)",
  "language": "python",
  "error": "NameError: name 'total' is not defined"
}
```

### Retrieve prompt history

```http
GET /api/history/
```

Returns up to the latest 30 history records for the current user context, including prompt, language, generated code, output, error, and creation timestamp.

## Run locally

### Prerequisites

Install the following before starting:

- Python 3.12
- Node.js and npm (use a version compatible with the Vite version in `frontend/package.json`)
- Git
- A C compiler (`gcc`) for C programs
- A C++ compiler (`g++`) for C++ programs
- OpenJDK (JDK, including `java` and `javac`) for Java programs
- Either Ollama with a downloaded model, or credentials for a compatible hosted AI provider

### 1. Clone the repository

```bash
git clone https://github.com/hissainikhalid-oss/cloud-ai-code-execution-.git
cd cloud-ai-code-execution-
```

### 2. Set up the backend

Create and activate a virtual environment.

**Windows PowerShell:**

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
python3 -m venv venv
source venv/bin/activate
```

Install Python dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file in the repository root. Configure it using the [environment variables](#environment-variables) section below.

Run database migrations and start Django:

```bash
python manage.py migrate
python manage.py runserver
```

The backend will be available at `http://127.0.0.1:8000/`.

### 3. Configure the AI provider

**Option A — Local Ollama**

1. Install and start Ollama.
2. Download the configured model:

```bash
ollama pull qwen2.5-coder:7b
```

3. Set `AI_PROVIDER=ollama` in the backend `.env` file.

**Option B — Hosted OpenAI-compatible provider**

Set `AI_PROVIDER=openai_compatible`, provide the provider's base URL and model name, and store the API key in `AI_API_KEY`. Never commit the key to Git.

### 4. Set up the frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Vite prints the local frontend URL (normally `http://localhost:5173`). The frontend's API base URL must point to the local Django API.

For a production frontend build:

```bash
npm run build
```

## Environment variables

Backend settings are read from environment variables. Create a local `.env` file; do not commit real credentials.

| Variable | Purpose | Local example |
|---|---|---|
| `DJANGO_DEBUG` | Enables or disables Django debug mode | `True` |
| `DJANGO_SECRET_KEY` | Django secret key | Use a private random value |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated allowed hostnames | `localhost,127.0.0.1` |
| `DJANGO_CORS_ALLOWED_ORIGINS` | Comma-separated frontend origins allowed by CORS | `http://localhost:5173` |
| `DJANGO_CSRF_TRUSTED_ORIGINS` | Trusted origins for CSRF checks | `http://localhost:5173` |
| `DATABASE_URL` | Database connection URL | Optional locally; SQLite is used when omitted |
| `AI_PROVIDER` | AI provider selector | `ollama` or `openai_compatible` |
| `OLLAMA_BASE_URL` | Ollama server URL | `http://localhost:11434` |
| `OLLAMA_MODEL` | Local Ollama model name | `qwen2.5-coder:7b` |
| `AI_API_KEY` | Hosted provider API key | Keep private; never commit |
| `AI_API_BASE_URL` | Hosted provider API base URL | `https://api.groq.com/openai/v1` |
| `AI_MODEL` | Hosted model identifier | `openai/gpt-oss-20b` |
| `VITE_API_BASE_URL` | Frontend API base URL | `http://127.0.0.1:8000/api/` |

Example local backend `.env` for Ollama:

```dotenv
DJANGO_DEBUG=True
DJANGO_SECRET_KEY=replace-with-a-private-development-secret
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
DJANGO_CORS_ALLOWED_ORIGINS=http://localhost:5173
DJANGO_CSRF_TRUSTED_ORIGINS=http://localhost:5173

AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5-coder:7b
```

Example hosted-provider configuration (set the secret value in your hosting dashboard, not in a committed file):

```dotenv
AI_PROVIDER=openai_compatible
AI_API_BASE_URL=https://api.groq.com/openai/v1
AI_MODEL=openai/gpt-oss-20b
# Set AI_API_KEY securely in your environment.
```

The frontend reads `VITE_API_BASE_URL` at build time. Set it in the frontend environment or hosting configuration before building.

## Docker and deployment

The backend Docker image is based on `python:3.12-slim-bookworm`. It installs:

- OpenJDK 17 headless JDK
- GCC
- G++
- Python dependencies from `requirements.txt`

At container startup, the configured command collects static files, applies Django migrations, and starts Gunicorn.

The `render.yaml` Blueprint describes three hosted resources:

1. **Backend web service:** Docker-based Django/Gunicorn service.
2. **Frontend static site:** React/Vite production build.
3. **PostgreSQL database:** connected to the backend through `DATABASE_URL`.

### Deployment checklist

1. Push the application code to the configured GitHub branch.
2. Ensure the Render backend service has its secret values configured, especially `DJANGO_SECRET_KEY` and `AI_API_KEY`.
3. Confirm `AI_PROVIDER`, `AI_API_BASE_URL`, and `AI_MODEL` match the selected provider.
4. Confirm the frontend's `VITE_API_BASE_URL` points to the deployed backend API.
5. Confirm the backend CORS setting allows the deployed frontend origin.
6. Wait for both frontend and backend deployments to complete.
7. Test generation, each supported language, custom input, execution, history, and each AI assistant action.

## Execution model and security

**Important:** This project is a development/portfolio demonstration, not a hardened public code-hosting or multi-tenant execution platform.

The current executor writes submitted source code to a temporary directory and launches local compiler/interpreter subprocesses. It applies timeouts and captures process output, but the implementation does not currently provide a dedicated OS/container sandbox per user program, resource quotas, network isolation, or a complete hostile-code isolation boundary.

Do not run untrusted code from the public internet on a production server with sensitive data or privileged access. Before offering unrestricted public execution, add a dedicated sandbox architecture (for example, isolated ephemeral containers or a purpose-built execution service), enforce CPU/memory/process limits, restrict filesystem and network access, and apply request rate limits.

Keep API keys and Django secrets in environment variables or hosting-provider secret settings. Never commit `.env` files, credentials, or database passwords.

## Current limitations

- The execution service supports Python, Java, C++, and C only.
- AI response quality and latency depend on the selected model and provider.
- Hosted AI calls can fail because of provider availability, rate limits, invalid configuration, or request errors.
- The current subprocess executor has timeouts but is not a secure sandbox for arbitrary untrusted code.
- History retrieval is limited to the latest 30 records in the current user context.
- Local development defaults to SQLite; the deployed Render configuration uses PostgreSQL.

## Development

Frontend scripts (run from `frontend/`):

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

Backend development server (run from the repository root with the virtual environment active):

```bash
python manage.py runserver
```

---

Built as a full-stack AI-assisted programming environment combining LLM integration, multi-language code execution, and a browser-based development interface.
