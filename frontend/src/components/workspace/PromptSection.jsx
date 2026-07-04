import PromptBox from "./PromptBox";
import LanguageSelector from "./LanguageSelector";
import GenerateButton from "./GenerateButton";

import "../../styles/workspace/prompt-section.css";

function PromptSection({
    prompt,
    setPrompt,
    language,
    setLanguage,
    onGenerate,
    loading,
}) {

    return (

    <section className="prompt-section">

        <h2>AI Prompt</h2>

        <p className="prompt-info">
            Describe your program in simple English.
        </p>

        <PromptBox
            prompt={prompt}
            setPrompt={setPrompt}
        />

        <div className="prompt-actions">

            <div className="language-card">

                <h3>Programming Language</h3>

                <p>
                    Choose the programming language in which you want the AI to generate the code.
                </p>

                <LanguageSelector
                    language={language}
                    setLanguage={setLanguage}
                />

            </div>

            <div className="generate-card">

                <h3>Generate Code</h3>

                <p>
                    Click the button below to generate your program automatically.
                </p>

                <GenerateButton
                    onGenerate={onGenerate}
                    loading={loading}
                />

            </div>

        </div>

    </section>

);

}

export default PromptSection;