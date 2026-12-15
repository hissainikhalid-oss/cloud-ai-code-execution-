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

    async function handleGenerate() {
        try {
            setLoading(true);
            const response = await api.post("generate/", {
                prompt,
                language,
            });
            setGeneratedCode(response.data.generated_code);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    async function handleRun() {
        try {
            const response = await api.post("execute/", {
                code: generatedCode,
                language,
                input: userInput,
            });
            setOutput(response.data.output);
            setError(response.data.error);
        } catch (error) {
            console.error(error);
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