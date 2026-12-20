
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time


EXECUTION_TIMEOUT = 10
COMPILATION_TIMEOUT = 20


def _error_result(message, execution_time=0):
    return {
        "success": False,
        "output": "",
        "error": message,
        "execution_time": round(execution_time, 3),
    }


def execute_python(code: str, user_input: str = "") -> dict:
    """Execute Python code and return its output."""

    start_time = time.time()

    try:
        with tempfile.TemporaryDirectory() as temp_dir:
            source_file = os.path.join(temp_dir, "main.py")

            with open(source_file, "w", encoding="utf-8") as file:
                file.write(code)

            result = subprocess.run(
                [sys.executable, source_file],
                input=user_input,
                text=True,
                capture_output=True,
                timeout=EXECUTION_TIMEOUT,
                cwd=temp_dir,
            )

            return {
                "success": result.returncode == 0,
                "output": result.stdout,
                "error": result.stderr,
                "execution_time": round(time.time() - start_time, 3),
            }

    except subprocess.TimeoutExpired:
        return _error_result(
            "Execution timed out.",
            time.time() - start_time
        )
    except Exception as exc:
        return _error_result(str(exc), time.time() - start_time)


def execute_compiled(code: str, language: str, user_input: str = "") -> dict:
    """Compile and execute C, C++, or Java programs."""

    start_time = time.time()

    try:
        with tempfile.TemporaryDirectory() as temp_dir:

            if language == "c":
                compiler = shutil.which("gcc")

                if not compiler:
                    return _error_result("GCC compiler was not found.")

                source_file = os.path.join(temp_dir, "main.c")
                executable = os.path.join(
                    temp_dir,
                    "main.exe" if os.name == "nt" else "main"
                )

                compile_command = [
                    compiler, source_file, "-o", executable
                ]
                run_command = [executable]

            elif language == "cpp":
                compiler = shutil.which("g++")

                if not compiler:
                    return _error_result("G++ compiler was not found.")

                source_file = os.path.join(temp_dir, "main.cpp")
                executable = os.path.join(
                    temp_dir,
                    "main.exe" if os.name == "nt" else "main"
                )

                compile_command = [
                    compiler, source_file, "-o", executable
                ]
                run_command = [executable]

            elif language == "java":
                javac = shutil.which("javac")
                java = shutil.which("java")

                if not javac or not java:
                    return _error_result(
                        "Java JDK was not found. Check your PATH."
                    )

                class_match = re.search(
                    r"\bpublic\s+(?:final\s+)?class\s+([A-Za-z_$][\w$]*)",
                    code
                )

                if not class_match:
                    class_match = re.search(
                        r"\bclass\s+([A-Za-z_$][\w$]*)",
                        code
                    )

                if not class_match:
                    return _error_result(
                        "Java code must contain a class declaration."
                    )

                class_name = class_match.group(1)
                source_file = os.path.join(
                    temp_dir, f"{class_name}.java"
                )

                compile_command = [javac, source_file]
                run_command = [java, "-cp", temp_dir, class_name]

            else:
                return _error_result(
                    f"Unsupported language: {language}"
                )

            with open(source_file, "w", encoding="utf-8") as file:
                file.write(code)

            compilation = subprocess.run(
                compile_command,
                text=True,
                capture_output=True,
                timeout=COMPILATION_TIMEOUT,
                cwd=temp_dir,
            )

            if compilation.returncode != 0:
                return {
                    "success": False,
                    "output": "",
                    "error": compilation.stderr,
                    "execution_time": round(
                        time.time() - start_time, 3
                    ),
                }

            result = subprocess.run(
                run_command,
                input=user_input,
                text=True,
                capture_output=True,
                timeout=EXECUTION_TIMEOUT,
                cwd=temp_dir,
            )

            return {
                "success": result.returncode == 0,
                "output": result.stdout,
                "error": result.stderr,
                "execution_time": round(
                    time.time() - start_time, 3
                ),
            }

    except subprocess.TimeoutExpired:
        return _error_result(
            "Compilation or execution timed out.",
            time.time() - start_time
        )
    except Exception as exc:
        return _error_result(str(exc), time.time() - start_time)


def execute_code(code: str, language: str, user_input: str = "") -> dict:
    """Dispatch code execution to the appropriate language runner."""

    language = language.strip().lower()

    if language == "python":
        return execute_python(code, user_input)

    if language in ("c", "cpp", "java"):
        return execute_compiled(code, language, user_input)

    return _error_result(f"Unsupported language: {language}")
