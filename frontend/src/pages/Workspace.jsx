import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../services/api";
import { useAppState } from "../context/AppStateContext";
import WelcomeCard from "../components/workspace/WelcomeCard";
import HowToUse from "../components/workspace/HowToUse";
import PromptSection from "../components/workspace/PromptSection";
import OutputConsole from "../components/workspace/OutputConsole";
import WorkspaceSection from "../components/workspace/WorkspaceSection";
import "../styles/workspace/workspace.css";

function Workspace() {
    const { workspace, setWorkspace, assistant, setAssistant } = useAppState();
    const { prompt, language, generatedCode, historyId, userInput, output, error } = workspace;
    const [loading, setLoading] = useState(false);
    const location = useLocation();

    const update = (changes) => setWorkspace(current => ({ ...current, ...changes }));

    useEffect(() => {
        const item = location.state?.historyItem;
        if (!item) return;
        update({
            prompt: item.prompt || "", language: item.language || "python",
            generatedCode: item.generated_code || "", historyId: item.id || null,
            output: item.output || "", error: item.error || "",
        });
        setAssistant(current => ({ ...current, code: item.generated_code || "", language: item.language || "python" }));
        window.history.replaceState({}, document.title);
    }, [location.state]);

    async function handleGenerate() {
        if (!prompt.trim()) return;
        try {
            setLoading(true); update({ error: "" });
            const response = await api.post("generate/", { prompt, language });
            if (response.data.generated_code) {
                const code = response.data.generated_code;
                update({ generatedCode: code, historyId: response.data.history_id || null, output: "", error: "" });
                setAssistant(current => ({ ...current, code, language }));
            } else if (response.data.answer) update({ error: response.data.answer });
            else update({ error: response.data.error || response.data.message || "Code generation failed." });
        } catch (requestError) {
            update({ error: requestError.response?.data?.error || "Unable to connect to the AI service." });
        } finally { setLoading(false); }
    }

    async function handleRun() {
        if (!generatedCode.trim()) return;
        try {
            update({ error: "", output: "" });
            const response = await api.post("execute/", {
                code: generatedCode, language, input: userInput, history_id: historyId,
            });
            update({ output: response.data.output || "", error: response.data.error || "" });
        } catch (requestError) {
            update({ error: requestError.response?.data?.error || "Code execution failed." });
        }
    }

    return <div className="workspace">
        <WelcomeCard />
        <HowToUse />
        <div id="prompt-section" className="workspace-anchor">
            <PromptSection prompt={prompt} setPrompt={value => update({ prompt: value })}
                language={language} setLanguage={value => update({ language: value })}
                onGenerate={handleGenerate} loading={loading} />
        </div>
        <WorkspaceSection code={generatedCode} setCode={value => {
            update({ generatedCode: value });
            setAssistant(current => ({ ...current, code: value }));
        }} language={language} userInput={userInput}
            setUserInput={value => update({ userInput: value })} onRun={handleRun} />
        <OutputConsole output={output} error={error} />
    </div>;
}
export default Workspace;