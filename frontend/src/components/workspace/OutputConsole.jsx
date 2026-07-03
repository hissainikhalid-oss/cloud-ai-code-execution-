import "../../styles/workspace/output.css";

function OutputConsole({ output, error }) {
    return (
        <div className="output-container">

            <h2>Execution Result</h2>

            <pre className={error ? "error" : "output"}>
                {error || output || "Run your code to see the output."}
            </pre>

        </div>
    );
}

export default OutputConsole;