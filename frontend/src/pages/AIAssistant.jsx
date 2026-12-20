import { useState } from "react";
import api from "../services/api";

const actions = [
    { id: "explain", title: "Explain code", text: "Get a beginner-friendly walkthrough of your program." },
    { id: "improve", title: "Improve code", text: "Review a cleaner and more efficient version." },
    { id: "debug", title: "Debug code", text: "Identify problems and review suggested corrections." },
];

function AIAssistant() {
    const [code, setCode] = useState("");
    const [language, setLanguage] = useState("python");
    const [action, setAction] = useState("explain");
    const [result, setResult] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function runAssistant(selected = action) {
        if (!code.trim()) { setError("Paste or write code before asking the assistant."); return; }
        setAction(selected); setLoading(true); setError(""); setResult("");
        try {
            const response = await api.post("assistant/", { action: selected, code, language, error: "" });
            if (!response.data.success) throw new Error(response.data.error || "Assistant request failed.");
            setResult(response.data.result || "No response was returned.");
        } catch (err) {
            setError(err.response?.data?.error || err.message || "Unable to reach the AI service.");
        } finally { setLoading(false); }
    }

    return (
        <div className="page-shell">
            <div className="page-heading"><span className="page-eyebrow">YOUR AI WORKBENCH</span><h1>AI Coding Assistant</h1><p>Explain, improve, and debug code in a dedicated workspace.</p></div>
            <div className="assistant-layout">
                <section className="page-panel assistant-input">
                    <div className="panel-heading"><div><span className="page-eyebrow">SOURCE CODE</span><h2>Code to review</h2></div>
                        <select value={language} onChange={e => setLanguage(e.target.value)} aria-label="Programming language">
                            <option value="python">Python</option><option value="cpp">C++</option><option value="c">C</option><option value="java">Java</option>
                        </select>
                    </div>
                    <textarea value={code} onChange={e => setCode(e.target.value)} placeholder="Paste your code here..." spellCheck="false" />
                    <div className="assistant-actions">{actions.map(item => <button key={item.id} className={action === item.id ? "primary-action" : "secondary-action"} onClick={() => runAssistant(item.id)} disabled={loading}>{item.title}</button>)}</div>
                </section>
                <section className="page-panel assistant-result">
                    <div className="panel-heading"><div><span className="page-eyebrow">AI RESPONSE</span><h2>{actions.find(item => item.id === action)?.title}</h2></div><span className="status-pill">{loading ? "PROCESSING" : "READY"}</span></div>
                    {loading ? <div className="page-empty">Analyzing your code…</div> : error ? <div className="page-error">{error}</div> : <pre>{result || "Choose an AI action to see its response here."}</pre>}
                </section>
            </div>
        </div>
    );
}
export default AIAssistant;