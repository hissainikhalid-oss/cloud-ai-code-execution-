import CodeEditor from "./CodeEditor";
import UserInput from "./UserInput";

import "../../styles/workspace/workspace-section.css";

function WorkspaceSection({
    code,
    setCode,
    language,
    userInput,
    setUserInput,
    onAssistantAction,
    assistantLoading,
    assistantResult,
    assistantError,
}) {
    return (
        <section className="workspace-section">
            <div className="workspace-grid">
                <div className="code-panel">
                    <div className="code-panel-heading">
                        <div>
                            <h3>Generated Code</h3>
                            <p>Review or edit the generated code before execution.</p>
                        </div>
                        <span className="editor-language">{language.toUpperCase()}</span>
                    </div>

                    <div className="ai-tools-bar">
                        <span className="ai-tools-label">AI TOOLS</span>
                        <button type="button" onClick={() => onAssistantAction("explain")} disabled={!code.trim() || assistantLoading}>
                            Explain
                        </button>
                        <button type="button" onClick={() => onAssistantAction("improve")} disabled={!code.trim() || assistantLoading}>
                            Improve
                        </button>
                        <button type="button" onClick={() => onAssistantAction("debug")} disabled={!code.trim() || assistantLoading}>
                            Debug
                        </button>
                        {assistantLoading && <span className="ai-tools-status">Thinking...</span>}
                    </div>

                    <CodeEditor code={code} setCode={setCode} language={language} />

                    {(assistantResult || assistantError) && (
                        <div className={assistantError ? "assistant-result assistant-result-error" : "assistant-result"}>
                            <div className="assistant-result-title">
                                {assistantError ? "Assistant error" : "AI assistant"}
                            </div>
                            <pre>{assistantError || assistantResult}</pre>
                        </div>
                    )}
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
