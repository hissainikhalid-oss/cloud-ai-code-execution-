import { useMemo, useState } from "react";
import "../../styles/workspace/ai-tools.css";

const TOOL_DETAILS = {
    explain: { label: "Explain Code", description: "Understand what your code does, step by step.", icon: "✳" },
    improve: { label: "Improve Code", description: "Refine readability, structure, and efficiency.", icon: "↗" },
    debug: { label: "Debug Code", description: "Find issues and review suggested corrections.", icon: "⌁" },
};

function AIToolsSection({
    code,
    onAssistantAction,
    assistantLoading,
    assistantAction,
    assistantResults,
    assistantError,
    improvedCode,
    onApplyImproved,
}) {
    const [activeTab, setActiveTab] = useState("explain");
    const [expanded, setExpanded] = useState(true);
    const [copied, setCopied] = useState(false);

    const activeResult = assistantResults[activeTab] || "";
    const displayText = activeTab === "improve" ? improvedCode : activeResult;
    const hasContent = Boolean(displayText || (activeTab === assistantAction && assistantLoading) || assistantError);

    async function handleCopy() {
        if (!displayText) return;
        try {
            await navigator.clipboard.writeText(displayText);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
        } catch {
            setCopied(false);
        }
    }

    const tabs = useMemo(() => [
        { id: "explain", label: "Explanation" },
        { id: "debug", label: "Debug results" },
        { id: "improve", label: "Improved code" },
    ], []);

    return (
        <section className="ai-assistant-section" id="ai-assistant-section">
            <div className="ai-assistant-heading">
                <div className="ai-assistant-heading-mark">✦</div>
                <div>
                    <span className="ai-assistant-eyebrow">INTELLIGENT CODE SUPPORT</span>
                    <h2>AI Coding Assistant</h2>
                    <p>Understand, refine, and troubleshoot your code with AI.</p>
                </div>
                <span className="ai-assistant-status"><i /> {code.trim() ? "AI READY" : "GENERATE CODE FIRST"}</span>
            </div>

            <div className="ai-tool-cards">
                {Object.entries(TOOL_DETAILS).map(([action, tool], index) => (
                    <button
                        className={`ai-tool-card ${assistantAction === action ? "is-active" : ""}`}
                        type="button"
                        key={action}
                        onClick={() => {
                            setActiveTab(action);
                            onAssistantAction(action);
                        }}
                        disabled={!code.trim() || assistantLoading}
                        style={{ "--tool-index": index }}
                    >
                        <span className="ai-tool-icon">{tool.icon}</span>
                        <span className="ai-tool-copy">
                            <strong>{tool.label}</strong>
                            <small>{tool.description}</small>
                        </span>
                        <span className="ai-tool-arrow">↗</span>
                    </button>
                ))}
            </div>

            <div className={`ai-response-panel ${expanded ? "is-expanded" : "is-collapsed"}`}>
                <div className="ai-response-topbar">
                    <div className="ai-response-title">
                        <span className="ai-response-spark">✦</span>
                        <div><strong>Assistant response</strong><small>Your AI coding workspace</small></div>
                    </div>
                    <div className="ai-response-actions">
                        <button type="button" onClick={handleCopy} disabled={!displayText} className="ai-utility-button">
                            {copied ? "Copied" : "Copy response"}
                        </button>
                        <button type="button" onClick={() => setExpanded(value => !value)} className="ai-utility-button ai-collapse-button">
                            {expanded ? "Collapse" : "Expand"} <span>{expanded ? "⌃" : "⌄"}</span>
                        </button>
                    </div>
                </div>

                <div className="ai-response-content">
                    <div className="ai-response-tabs" role="tablist" aria-label="AI response type">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={activeTab === tab.id}
                                className={activeTab === tab.id ? "active" : ""}
                                onClick={() => setActiveTab(tab.id)}
                            >{tab.label}</button>
                        ))}
                    </div>

                    <div className="ai-response-body" role="tabpanel">
                        {assistantLoading && assistantAction === activeTab ? (
                            <div className="ai-thinking-state"><span className="ai-thinking-dots"><i /><i /><i /></span><span>Analyzing your code…</span></div>
                        ) : assistantError && assistantAction === activeTab ? (
                            <div className="ai-response-error">{assistantError}</div>
                        ) : !hasContent ? (
                            <div className="ai-response-empty"><span>✧</span><strong>Your AI insights will appear here</strong><small>Choose Explain, Improve, or Debug to get started.</small></div>
                        ) : activeTab === "improve" ? (
                            <pre className="ai-improved-code">{improvedCode || "No improved code is available yet."}</pre>
                        ) : (
                            <pre className="ai-response-text">{activeResult}</pre>
                        )}
                    </div>

                    {activeTab === "improve" && improvedCode && !assistantLoading && (
                        <div className="ai-apply-row">
                            <span>Review the suggested version before replacing your editor code.</span>
                            <button type="button" onClick={onApplyImproved}>Apply to Editor <span>→</span></button>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}

export default AIToolsSection;
