import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAppState } from "../context/AppStateContext";

function PromptHistory() {
    const [items, setItems] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const { setWorkspace, setAssistant } = useAppState();

    async function loadHistory() {
        setLoading(true); setError("");
        try { const response = await api.get("history/"); setItems(response.data.history || []); }
        catch (err) { setError(err.response?.data?.error || "Unable to load prompt history. Check that the backend is running."); }
        finally { setLoading(false); }
    }
    useEffect(() => { loadHistory(); }, []);
    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return q ? items.filter(item => item.prompt.toLowerCase().includes(q) || item.language.toLowerCase().includes(q)) : items;
    }, [items, search]);

    function openItem(item) {
        setWorkspace(current => ({ ...current, prompt: item.prompt || "", language: item.language || "python", generatedCode: item.generated_code || "", historyId: item.id || null, output: item.output || "", error: item.error || "" }));
        setAssistant(current => ({ ...current, code: item.generated_code || "", language: item.language || "python" }));
        navigate("/workspace");
    }
    return <div className="page-shell">
        <div className="page-heading page-heading-row"><div><span className="page-eyebrow">SAVED WORK</span><h1>Prompt History</h1><p>Find and reopen your previous code generations and execution results.</p></div><button className="secondary-action" onClick={loadHistory} disabled={loading}>{loading ? "Refreshing…" : "Refresh history"}</button></div>
        <section className="page-panel history-page-panel">
            <div className="history-page-toolbar"><input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search prompts or languages…" /><span>{filtered.length} records</span></div>
            {loading ? <div className="page-empty">Loading saved prompts…</div> : error ? <div className="page-error">{error}</div> : filtered.length === 0 ? <div className="page-empty">{search ? "No matching prompts found." : "No prompt history yet. Generate code in the Workspace and it will appear here."}</div> :
                <div className="history-page-list">{filtered.map(item => <article className="history-page-item" key={item.id}><div><div className="history-meta"><span className="status-pill">{item.language.toUpperCase()}</span><time>{new Date(item.created_at).toLocaleString()}</time></div><h2>{item.prompt}</h2><pre>{(item.generated_code || "").split("\n").slice(0, 3).join("\n")}</pre>{item.error && <small className="page-error">{item.error}</small>}</div><button className="primary-action" onClick={() => openItem(item)}>Open in workspace</button></article>)}</div>}
        </section>
    </div>;
}
export default PromptHistory;