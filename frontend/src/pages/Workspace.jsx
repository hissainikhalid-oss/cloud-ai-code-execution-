import { useState } from "react";

import api from "../services/api";

import WelcomeCard from "../components/workspace/WelcomeCard";
import HowToUse from "../components/workspace/HowToUse";
import PromptSection from "../components/workspace/PromptSection";
import CodeEditor from "../components/workspace/CodeEditor";
import OutputConsole from "../components/workspace/OutputConsole";

import "../styles/workspace/workspace.css";

function Workspace() {

    const [prompt, setPrompt] = useState("");
    const [language, setLanguage] = useState("python");

    const [generatedCode, setGeneratedCode] = useState("");

    const [output, setOutput] = useState("");
    const [error, setError] = useState("");

    const [loading, setLoading] = useState(false);

async function handleGenerate() {

    try {

        setLoading(true);

        const response = await api.post(
            "generate/",
            {
                prompt,
                language,
            }
        );

        console.log(response.data);

        setGeneratedCode(
            response.data.generated_code
        );

    }

    catch (error) {

        console.error(error);

    }

    finally {

        setLoading(false);

    }

}

async function handleRun() {

    try {

        const response = await api.post(
            "execute/",
            {
                code: generatedCode,
                language: language,
            }
        );

        setOutput(response.data.output);
        setError(response.data.error);

    }

    catch (error) {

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

            <CodeEditor
                code={generatedCode}
                setCode={setGeneratedCode}
                language={language}
            />

            <button
            className="generate-btn"
            onClick={handleRun}
            >
               Run Code
            </button>

           <OutputConsole
               output={output}
               error={error}
            />

        </div>

    );

}

export default Workspace;