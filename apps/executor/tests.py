import subprocess
from unittest.mock import patch

from django.test import SimpleTestCase

from apps.executor.services import (
    execute_code,
    execute_python,
    execute_compiled,
)


class PythonExecutionTests(SimpleTestCase):

    def test_python_execution_success(self):
        result = execute_python("print('Hello')")

        self.assertTrue(result["success"])
        self.assertEqual(result["output"].strip(), "Hello")
        self.assertEqual(result["error"], "")
        self.assertGreaterEqual(result["execution_time"], 0)

    def test_python_execution_with_user_input(self):
        code = "name = input()\nprint('Hello', name)"

        result = execute_python(code, "Khalid")

        self.assertTrue(result["success"])
        self.assertEqual(result["output"].strip(), "Hello Khalid")

    def test_python_execution_error(self):
        result = execute_python("print(undefined_variable)")

        self.assertFalse(result["success"])
        self.assertIn("NameError", result["error"])

    @patch(
        "apps.executor.services.subprocess.run",
        side_effect=subprocess.TimeoutExpired(
            cmd="python",
            timeout=10,
        ),
    )
    def test_python_execution_timeout(self, mock_run):
        result = execute_python("while True: pass")

        self.assertFalse(result["success"])
        self.assertEqual(result["error"], "Execution timed out.")


class CodeExecutionDispatcherTests(SimpleTestCase):

    def test_dispatches_python(self):
        with patch(
            "apps.executor.services.execute_python"
        ) as mock_python:
            mock_python.return_value = {
                "success": True,
                "output": "Python",
                "error": "",
                "execution_time": 0.1,
            }

            result = execute_code("print('Python')", "PYTHON")

            self.assertTrue(result["success"])
            mock_python.assert_called_once()

    def test_dispatches_cpp(self):
        with patch(
            "apps.executor.services.execute_compiled"
        ) as mock_compiled:
            mock_compiled.return_value = {
                "success": True,
                "output": "C++",
                "error": "",
                "execution_time": 0.1,
            }

            result = execute_code("int main() {}", "cpp")

            self.assertTrue(result["success"])
            mock_compiled.assert_called_once_with(
                "int main() {}",
                "cpp",
                "",
            )

    def test_unsupported_language(self):
        result = execute_code("some code", "ruby")

        self.assertFalse(result["success"])
        self.assertIn("Unsupported language", result["error"])

    def test_compiled_execution_rejects_unsupported_language(self):
        result = execute_compiled("some code", "ruby")

        self.assertFalse(result["success"])
        self.assertIn("Unsupported language", result["error"])