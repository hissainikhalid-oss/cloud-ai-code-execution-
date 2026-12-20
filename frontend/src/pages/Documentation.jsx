import { Link } from "react-router-dom";

const sections = [
    ["01", "Generate code", "Open the Workspace, describe the program you want, choose a programming language, and select Generate Code."],
    ["02", "Edit your program", "Review and modify the generated source in the Monaco editor. Add runtime input in the Program Input panel when required."],
    ["03", "Execute code", "Select Run Code in the editor toolbar. The current execution output and errors appear in the output area of the Workspace."],
    ["04", "Use AI assistance", "Open AI Assistant to request an explanation, an improved version, or debugging guidance. Review suggestions before using them."],
    ["05", "Revisit previous work", "Prompt History lists saved prompts and generated code. Open a record to return to it in the Workspace."],
];
function Documentation() {
    return <div className="page-shell docs-shell">
        <div className="page-heading"><span className="page-eyebrow">PLATFORM GUIDE</span><h1>Documentation</h1><p>Learn the main workflow and understand how the Cloud AI Code Generation and Execution System is organized.</p></div>
        <div className="docs-layout"><aside className="page-panel docs-index"><strong>On this page</strong>{sections.map(([n,t]) => <a key={n} href={"#guide-"+n}>{n} · {t}</a>)}</aside><div className="docs-content">{sections.map(([n,t,d]) => <section className="page-panel docs-section" id={"guide-"+n} key={n}><span className="page-eyebrow">GUIDE {n}</span><h2>{t}</h2><p>{d}</p></section>)}<section className="page-panel docs-section"><span className="page-eyebrow">CURRENT CAPABILITIES</span><h2>Supported execution</h2><p>The current backend execution endpoint supports Python. Other language options are available in the interface, but execution support depends on the backend implementation.</p><Link className="primary-action" to="/workspace">Open Workspace</Link></section></div></div>
    </div>;
}
export default Documentation;