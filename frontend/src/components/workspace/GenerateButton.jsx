import "../../styles/workspace/button.css";

function GenerateButton({ onGenerate, loading }) {
    return (
        <button
            className="generate-button"
            onClick={onGenerate}
            disabled={loading}
        >
            {loading ? "Generating..." : "Generate Code"}
        </button>
    );
}

export default GenerateButton;