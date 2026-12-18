import "../../styles/workspace/output.css";

function OutputConsole({ output, error }) {
    return (
        <section className="output-container" id="execution-output">
            <h2>Execution Result</h2>
            <pre className={error ? "error" : "output"}>
                {error || output || "Run your code to see the output."}
            </pre>
        </section>
    );
}

export default OutputConsole;
