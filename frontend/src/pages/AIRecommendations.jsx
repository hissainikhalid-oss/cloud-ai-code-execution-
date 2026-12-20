import { Link } from "react-router-dom";

const recommendations = [
    ["Readable code", "Use meaningful variable and function names. Keep each function focused on one responsibility.", "Maintainability"],
    ["Handle edge cases", "Validate empty input, unexpected values, and boundary conditions before processing.", "Reliability"],
    ["Improve performance", "Choose suitable data structures and avoid repeated work inside loops when possible.", "Efficiency"],
    ["Test before execution", "Try normal inputs, boundary values, and invalid inputs to catch issues early.", "Testing"],
    ["Keep code secure", "Validate user input and avoid executing untrusted code outside a restricted environment.", "Security"],
    ["Document decisions", "Add concise comments where the reasoning is not obvious and keep setup instructions current.", "Documentation"],
];

function AIRecommendations() {
    return <div className="page-shell">
        <div className="page-heading"><span className="page-eyebrow">DEVELOPMENT GUIDANCE</span><h1>AI Recommendations</h1><p>A dedicated space for practical suggestions that improve code quality, reliability, and maintainability.</p></div>
        <div className="recommendation-grid">{recommendations.map(([title, body, tag], i) => <article className="page-panel recommendation-card" key={title}><span className="recommendation-number">0{i+1}</span><span className="status-pill">{tag}</span><h2>{title}</h2><p>{body}</p></article>)}</div>
        <div className="page-cta"><div><h2>Want feedback on your own code?</h2><p>Send a code sample to the AI Assistant for an explanation, improvement, or debugging review.</p></div><Link className="primary-action" to="/ai-assistant">Open AI Assistant</Link></div>
    </div>;
}
export default AIRecommendations;