import { useMemo, useState } from "react";
import "../../styles/workspace/prompt-history.css";

function PromptHistorySection({ items, loading, error, onRefresh, onLoad }) {
    const [search, setSearch] = useState("");
    const filteredItems = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return items;
        return items.filter(item => item.prompt.toLowerCase().includes(query) || item.language.toLowerCase().includes(query));
    }, [items, search]);

    function formatDate(value) {
        return new Date(value).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
    }

    return (
        <section className="prompt-history-section" id="prompt-history-section">
            <div className="history-heading">
                <div>
                    <span className="history-eyebrow">YOUR WORKSPACE</span>
                    <h2>Prompt History</h2>
                    <p>Reopen previous prompts, generated code, and execution results.</p>
                </div>
                <button type="button" className="history-refresh" onClick={onRefresh} disabled={loading}>
                    {loading ? "Refreshing..." : "↻ Refresh"}
                </button>
            </div>
            <div className="history-toolbar">
                <input type="search" value={search} onChange={event => setSearch(event.target.value)}
                    placeholder="Search prompts or languages..." aria-label="Search prompt history" />
                <span>{filteredItems.length} {filteredItems.length === 1 ? "record" : "records"}</span>
            </div>
            {error && <p className="history-error">{error}</p>}
            {loading && items.length === 0 ? (
                <div className="history-empty">Loading your prompt history...</div>
            ) : filteredItems.length === 0 ? (
                <div className="history-empty">
                    <span className="history-empty-icon">⌁</span>
                    <strong>{search ? "No matching prompts" : "No prompt history yet"}</strong>
                    <p>{search ? "Try another search term." : "Generate your first program and it will appear here."}</p>
                </div>
            ) : (
                <div className="history-list">
                    {filteredItems.map(item => (
                        <article className="history-item" key={item.id}>
                            <div className="history-item-main">
                                <div className="history-item-meta">
                                    <span className="history-language">{item.language.toUpperCase()}</span>
                                    <time dateTime={item.created_at}>{formatDate(item.created_at)}</time>
                                </div>
                                <h3>{item.prompt}</h3>
                                <p className="history-code-preview">{item.generated_code.split("\n").slice(0, 2).join(" ").slice(0, 150)}</p>
                                {(item.output || item.error) && <span className={item.error ? "history-result-tag has-error" : "history-result-tag"}>{item.error ? "Execution error saved" : "Execution result saved"}</span>}
                            </div>
                            <button type="button" className="history-load-button" onClick={() => onLoad(item)}>Open</button>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
export default PromptHistorySection;
