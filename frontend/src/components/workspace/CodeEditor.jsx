import Editor from "@monaco-editor/react";

import "../../styles/workspace/editor.css";

function CodeEditor({ code, setCode, language }) {
    return (
        <div className="editor-container">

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