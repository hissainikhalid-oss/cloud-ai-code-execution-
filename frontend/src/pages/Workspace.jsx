import { useState } from "react";

import api from "../services/api";

import WelcomeCard from "../components/workspace/WelcomeCard";
import HowToUse from "../components/workspace/HowToUse";
import PromptSection from "../components/workspace/PromptSection";
import OutputConsole from "../components/workspace/OutputConsole";
import WorkspaceSection from "../components/workspace/WorkspaceSection";
import AIToolsSection from "../components/workspace/AIToolsSection";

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
    const [assistantAction, setAssistantAction] = useState("");
    const [assistantResults, setAssistantResults] = useState({});
    const [assistantError, setAssistantError] = useState("");
    const [improvedCode, setImprovedCode] = useState("");

    function jumpToSection(sectionId) {
        document.getElementById(sectionId)?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    }

    async function handleGenerate() {
        if (!prompt.trim()) return;

        try {
            setLoading(true);
            setError("");
            const response = await api.post("generate/", { prompt, language });
            if (response.data.generated_code) {
                setGeneratedCode(response.data.generated_code);
                setAssistantResults({});
                setAssistantError("");
                setImprovedCode("");
                requestAnimationFrame(() => jumpToSection("editor-section"));
            } else if (response.data.answer) {
                setError(response.data.answer);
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
            setAssistantAction(action);
            setAssistantError("");
            if (action === "improve") setImprovedCode("");

            const response = await api.post("assistant/", {
                action,
                code: generatedCode,
                language,
                error,
            });

            if (!response.data.success) {
                throw new Error(response.data.error || "The AI assistant could not complete this action.");
            }

            const result = response.data.result || "";
            if (action === "improve") {
                const cleanedCode = result
                    .replace(/^\s*```[\w-]*\s*/i, "")
                    .replace(/\s*```\s*$/, "")
                    .trim();
                setImprovedCode(cleanedCode);
            } else {
                setAssistantResults(previous => ({ ...previous, [action]: result }));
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
            requestAnimationFrame(() => jumpToSection("execution-output"));
        } catch (requestError) {
            console.error(requestError);
            setError(requestError.response?.data?.error || "Code execution failed.");
            requestAnimationFrame(() => jumpToSection("execution-output"));
        }
    }

    return (
        <div className="workspace">
            <WelcomeCard />
            <HowToUse />

            <nav className="workspace-quick-nav" aria-label="Workspace sections">
                <span className="quick-nav-label">QUICK ACCESS</span>
                <button type="button" onClick={() => jumpToSection("prompt-section")}>Prompt</button>
                <button type="button" onClick={() => jumpToSection("editor-section")}>Editor</button>
                <button type="button" onClick={() => jumpToSection("ai-assistant-section")}>AI Assistant</button>
                <button type="button" onClick={() => jumpToSection("execution-output")}>Output</button>
            </nav>

            <div id="prompt-section" className="workspace-anchor">
                <PromptSection
                    prompt={prompt}
                    setPrompt={setPrompt}
                    language={language}
                    setLanguage={setLanguage}
                    onGenerate={handleGenerate}
                    loading={loading}
                />
            </div>

            <WorkspaceSection
                code={generatedCode}
                setCode={setGeneratedCode}
                language={language}
                userInput={userInput}
                setUserInput={setUserInput}
            />

            <AIToolsSection
                code={generatedCode}
                onAssistantAction={handleAssistantAction}
                assistantLoading={assistantLoading}
                assistantAction={assistantAction}
                assistantResults={assistantResults}
                assistantError={assistantError}
                improvedCode={improvedCode}
                onApplyImproved={() => setGeneratedCode(improvedCode)}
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
