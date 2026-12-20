import api from "../services/api";
import { useAppState } from "../context/AppStateContext";

const actions = [
    { id: "explain", title: "Explain code" },
    { id: "improve", title: "Improve code" },
    { id: "debug", title: "Debug code" },
];

function AIAssistant() {
    const { workspace, assistant, setAssistant } = useAppState();
    const { code, language, action, result, results, improvedCode, error, loading } = assistant;
    const activeCode = code || workspace.generatedCode;
    const activeLanguage = code ? language : workspace.language;
    const update = changes => setAssistant(current => ({ ...current, ...changes }));

    async function runAssistant(selected = action) {
        if (!activeCode.trim()) { update({ error: "Generate code in Workspace or paste code here first." }); return; }
        update({ code: activeCode, language: activeLanguage, action: selected, error: "" });
        update({ loading: true });
        try {
            const response = await api.post("assistant/", {
                action: selected, code: activeCode, language: activeLanguage,
                error: selected === "debug" ? workspace.error : "",
            });
            if (!response.data.success) throw new Error(response.data.error || "Assistant request failed.");
            const answer = response.data.result || "No response was returned.";
            if (selected === "improve") {
                const cleaned = answer.replace(/^\s*```[\w-]*\s*/i, "").replace(/\s*```\s*$/, "").trim();
                setAssistant(current => ({ ...current, result: answer, improvedCode: cleaned, results: { ...current.results, [selected]: answer }, error: "" }));
            } else setAssistant(current => ({ ...current, result: answer, results: { ...current.results, [selected]: answer }, error: "" }));
        } catch (err) {
            update({ error: err.response?.data?.error || err.message || "Unable to reach the AI service." });
        } finally { update({ loading: false }); }
    }

    return <div className="page-shell">
        <div className="page-heading"><span className="page-eyebrow">YOUR AI WORKBENCH</span><h1>AI Coding Assistant</h1><p>Your code and previous AI responses remain available when you switch pages.</p></div>
        <div className="assistant-layout">
            <section className="page-panel assistant-input">
                <div className="panel-heading"><div><span className="page-eyebrow">SOURCE CODE</span><h2>Code to review</h2></div>
                    <select value={language} onChange={e => update({ language: e.target.value })} aria-label="Programming language">
                        <option value="python">Python</option><option value="cpp">C++</option><option value="c">C</option><option value="java">Java</option>
                    </select>
                </div>
                <textarea value={code || workspace.generatedCode} onChange={e => update({ code: e.target.value })} placeholder="Your generated Workspace code will appear here. You can also paste code..." spellCheck="false" />
                <div className="assistant-actions">{actions.map(item => <button key={item.id} className={action === item.id ? "primary-action" : "secondary-action"} onClick={() => runAssistant(item.id)} disabled={loading}>{item.title}</button>)}</div>
            </section>
            <section className="page-panel assistant-result">
                <div className="panel-heading"><div><span className="page-eyebrow">AI RESPONSE</span><h2>{actions.find(item => item.id === action)?.title}</h2></div><span className="status-pill">{loading ? "PROCESSING" : "SAVED"}</span></div>
                {loading ? <div className="page-empty">Analyzing your code…</div> : error ? <div className="page-error">{error}</div> : <pre>{results[action] || result || "Choose an AI action to see its response here."}</pre>}
                {action === "improve" && improvedCode && <button className="primary-action" onClick={() => {
                    update({ code: improvedCode });
                    setAssistant(current => ({ ...current, code: improvedCode }));
                }}>Use improved code in AI Assistant</button>}
            </section>
        </div>
    </div>;
}
export default AIAssistant;