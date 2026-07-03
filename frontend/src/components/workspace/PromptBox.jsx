import "../../styles/workspace/promptbox.css";

function PromptBox({ prompt, setPrompt }) {
    return (
        <div className="prompt-box">
            <h2>AI Prompt</h2>

            <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Example: Write a Python program to calculate factorial"
            />
        </div>
    );
}

export default PromptBox;