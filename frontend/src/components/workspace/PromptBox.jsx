import "../../styles/workspace/promptbox.css";

function PromptBox({ prompt, setPrompt }) {
    function handleChange(e) {
        setPrompt(e.target.value);

        e.target.style.height = "50px";

        const newHeight = Math.min(e.target.scrollHeight, 180);

        e.target.style.height = newHeight + "px";
    }

    return (
        <div className="prompt-box">

            <textarea
                value={prompt}
                placeholder="Example: Write a Python program to calculate factorial"
                onChange={handleChange}
            />
        </div>
    );
}

export default PromptBox;