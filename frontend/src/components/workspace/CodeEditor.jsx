import Editor from "@monaco-editor/react";

import "../../styles/workspace/editor.css";

function CodeEditor({ code, setCode, language }) {
    return (
        <div className="editor-container">

            <h2>Generated Code</h2>

            <Editor
                height="500px"
                language={language}
                value={code}
                onChange={(value) => setCode(value)}
                theme="vs-dark"
            />

        </div>
    );
}

export default CodeEditor;