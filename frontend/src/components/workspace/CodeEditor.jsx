import Editor from "@monaco-editor/react";

import "../../styles/workspace/editor.css";

function CodeEditor({ code, setCode, language }) {
    return (
        <div className="editor-container">
            <Editor
                height="100%"
                language={language}
                value={code}
                onChange={(value) => setCode(value)}
                theme="vs-dark"
                options={{
                    automaticLayout: true,
                    smoothScrolling: true,
                    cursorBlinking: "smooth",
                    cursorSmoothCaretAnimation: "on",
                    cursorWidth: 2,
                    roundedSelection: true,
                    renderLineHighlight: "all",
                    padding: { top: 14, bottom: 14 },
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    fontSize: 14,
                    lineHeight: 22,
                    scrollbar: {
                        verticalScrollbarSize: 8,
                        horizontalScrollbarSize: 8,
                        useShadows: false,
                    },
                }}
            />
        </div>
    );
}

export default CodeEditor;
