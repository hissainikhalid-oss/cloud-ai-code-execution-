import { useState } from "react";

import api from "../services/api";

import WelcomeCard from "../components/workspace/WelcomeCard";
import HowToUse from "../components/workspace/HowToUse";
import PromptSection from "../components/workspace/PromptSection";
import OutputConsole from "../components/workspace/OutputConsole";
import WorkspaceSection from "../components/workspace/WorkspaceSection";

import "../styles/workspace/workspace.css";

function Workspace() {
    const [prompt, setPrompt] = useState("");
    const [language, setLanguage] = useState("python");
    const [generatedCode, setGeneratedCode] = useState("");
    const [userInput, setUserInput] = useState("");
    const [output, setOutput] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [assistantLoading, setAssistantLoading] = useState(false);
    const [assistantResult, setAssistantResult] = useState("");
    const [assistantError, setAssistantError] = useState("");

    async function handleGenerate() {
        if (!prompt.trim()) return;

        try {
            setLoading(true);
            setError("");
            const response = await api.post("generate/", { prompt, language });
            if (response.data.generated_code) {
                setGeneratedCode(response.data.generated_code);
                setAssistantResult("");
                setAssistantError("");
            } else if (response.data.answer) {
                setAssistantResult(response.data.answer);
            } else {
                setError(response.data.error || response.data.message || "Code generation failed.");
            }
        } catch (requestError) {
            console.error(requestError);
            setError(requestError.response?.data?.error || "Unable to connect to the AI service.");
        } finally {
            setLoading(false);
        }
    }

    async function handleAssistantAction(action) {
        if (!generatedCode.trim()) return;

        try {
            setAssistantLoading(true);
            setAssistantResult("");
            setAssistantError("");

            const response = await api.post("assistant/", {
                action,
                code: generatedCode,
                language,
                error,
            });

            if (!response.data.success) {
                throw new Error(response.data.error || "The AI assistant could not complete this action.");
            }

            if (action === "improve") {
                setGeneratedCode(response.data.result);
                setAssistantResult("Your code has been improved. Review the updated code before running it.");
            } else {
                setAssistantResult(response.data.result);
            }
        } catch (requestError) {
            console.error(requestError);
            setAssistantError(
                requestError.response?.data?.error ||
                requestError.message ||
                "The AI assistant is temporarily unavailable."
            );
        } finally {
            setAssistantLoading(false);
        }
    }

    async function handleRun() {
        if (!generatedCode.trim()) return;

        try {
            setError("");
            setOutput("");
            const response = await api.post("execute/", {
                code: generatedCode,
                language,
                input: userInput,
            });
            setOutput(response.data.output || "");
            setError(response.data.error || "");
        } catch (requestError) {
            console.error(requestError);
            setError(requestError.response?.data?.error || "Code execution failed.");
        }
    }

    return (
        <div className="workspace">
            <WelcomeCard />
            <HowToUse />

            <PromptSection
                prompt={prompt}
                setPrompt={setPrompt}
                language={language}
                setLanguage={setLanguage}
                onGenerate={handleGenerate}
                loading={loading}
            />

            <WorkspaceSection
                code={generatedCode}
                setCode={setGeneratedCode}
                language={language}
                userInput={userInput}
                setUserInput={setUserInput}
                onAssistantAction={handleAssistantAction}
                assistantLoading={assistantLoading}
                assistantResult={assistantResult}
                assistantError={assistantError}
            />

            <button
                className="run-button"
                onClick={handleRun}
                disabled={!generatedCode.trim()}
            >
                Run Code
            </button>

            <OutputConsole output={output} error={error} />
        </div>
    );
}

export default Workspace;
