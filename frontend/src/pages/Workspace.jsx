import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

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
    const [historyId, setHistoryId] = useState(null);
    const [historyItems, setHistoryItems] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [historyError, setHistoryError] = useState("");
    const [userInput, setUserInput] = useState("");
    const [output, setOutput] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);



    async function refreshHistory() {
        try {
            setHistoryLoading(true);
            setHistoryError("");
            const response = await api.get("history/");
            setHistoryItems(response.data.history || []);
        } catch (requestError) {
            console.error(requestError);
            setHistoryError(requestError.response?.data?.error || "Unable to load prompt history.");
        } finally {
            setHistoryLoading(false);
        }
    }

    useEffect(() => { refreshHistory(); }, []);

    const location = useLocation();
    useEffect(() => {
        const item = location.state?.historyItem;
        if (!item) return;
        setPrompt(item.prompt || "");
        setLanguage(item.language || "python");
        setGeneratedCode(item.generated_code || "");
        setHistoryId(item.id || null);
        setOutput(item.output || "");
        setError(item.error || "");
        window.history.replaceState({}, document.title);
    }, [location.state]);

    async function handleGenerate() {
        if (!prompt.trim()) return;
        try {
            setLoading(true);
            setError("");
            const response = await api.post("generate/", { prompt, language });
            if (response.data.generated_code) {
                setGeneratedCode(response.data.generated_code);
                setHistoryId(response.data.history_id || null);
                setOutput("");
                setError("");
                refreshHistory();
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
            const response = await api.post("assistant/", { action, code: generatedCode, language, error });
            if (!response.data.success) throw new Error(response.data.error || "The AI assistant could not complete this action.");
            const result = response.data.result || "";
            if (action === "improve") {
                const cleanedCode = result
                    .replace(/^\s*\x60\x60\x60[\w-]*\s*/i, "")
                    .replace(/\s*\x60\x60\x60\s*$/, "")
                    .trim();
                setImprovedCode(cleanedCode);
            } else {
                setAssistantResults(previous => ({ ...previous, [action]: result }));
            }
        } catch (requestError) {
            console.error(requestError);
            setAssistantError(requestError.response?.data?.error || requestError.message || "The AI assistant is temporarily unavailable.");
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
                history_id: historyId,
            });
            setOutput(response.data.output || "");
            setError(response.data.error || "");
            refreshHistory();

        } catch (requestError) {
            console.error(requestError);
            setError(requestError.response?.data?.error || "Code execution failed.");

        }
    }

    function handleLoadHistory(item) {
        setPrompt(item.prompt);
        setLanguage(item.language);
        setGeneratedCode(item.generated_code);
        setHistoryId(item.id);
        setOutput(item.output || "");
        setError(item.error || "");
        setAssistantResults({});
        setAssistantError("");
        setImprovedCode("");
        requestAnimationFrame(() => jumpToSection("editor-section"));
    }

    return (
        <div className="workspace">
            <WelcomeCard />
            <HowToUse />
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
                onRun={handleRun}
            />

            <OutputConsole output={output} error={error} />

        </div>
    );
}

export default Workspace;
