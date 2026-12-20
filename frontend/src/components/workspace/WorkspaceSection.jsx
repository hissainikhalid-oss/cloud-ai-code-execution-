import CodeEditor from "./CodeEditor";
import UserInput from "./UserInput";

import "../../styles/workspace/workspace-section.css";

const LANGUAGE_LABELS = {
    python: "Python",
    c: "C",
    cpp: "C++",
    java: "Java",
};

function WorkspaceSection({ code, setCode, language, userInput, setUserInput, onRun }) {
    const languageLabel = LANGUAGE_LABELS[language] || language.toUpperCase();

    return (
        <section className="workspace-section" id="editor-section">
            <div className="workspace-grid">
                <div className="code-panel">
                    <div className="code-panel-heading">
                        <div>
                            <h3>Generated Code</h3>
                            <p>Review or edit the generated code before execution.</p>
                        </div>
                        <div className="editor-toolbar">
                            <span className="editor-language">{languageLabel}</span>
                            <button
                                type="button"
                                className="run-button editor-run-button"
                                onClick={onRun}
                                disabled={!code.trim()}
                                title={`Run ${languageLabel} code`}
                            >
                                <span aria-hidden="true">▶</span> Run Code
                            </button>
                        </div>
                    </div>
                    <CodeEditor code={code} setCode={setCode} language={language} />
                </div>

                <div className="input-panel">
                    <h3>Program Input</h3>
                    <p>Enter values that your program requires during execution.</p>
                    <UserInput userInput={userInput} setUserInput={setUserInput} />
                </div>
            </div>
        </section>
    );
}

export default WorkspaceSection;
