import Editor from "@monaco-editor/react";

import "../../styles/workspace/editor.css";

function configureEditorTheme(monaco) {
    monaco.editor.defineTheme("cloud-ai-dark", {
        base: "vs-dark",
        inherit: true,
        rules: [
            { token: "comment", foreground: "7186A8", fontStyle: "italic" },
            { token: "keyword", foreground: "C792EA" },
            { token: "string", foreground: "A5D6A7" },
            { token: "number", foreground: "F6C177" },
            { token: "function", foreground: "82AAFF" },
            { token: "type", foreground: "89DDFF" },
        ],
        colors: {
            "editor.background": "#0B1728",
            "editor.foreground": "#D8E3F3",
            "editorLineNumber.foreground": "#526681",
            "editorLineNumber.activeForeground": "#B8C9E3",
            "editorCursor.foreground": "#91B4FF",
            "editor.lineHighlightBackground": "#14243A",
            "editor.selectionBackground": "#26466B",
            "editor.inactiveSelectionBackground": "#1A3452",
            "editorIndentGuide.background1": "#1B2B42",
            "editorIndentGuide.activeBackground1": "#385477",
            "editorGutter.background": "#0B1728",
            "editorWidget.background": "#101F34",
            "editorWidget.border": "#263B59",
            "editorSuggestWidget.background": "#101F34",
            "editorSuggestWidget.border": "#263B59",
            "editorSuggestWidget.selectedBackground": "#1B3555",
            "scrollbarSlider.background": "#34496788",
            "scrollbarSlider.hoverBackground": "#49658A99",
            "scrollbarSlider.activeBackground": "#5C7EABAA",
        },
    });
}

function CodeEditor({ code, setCode, language }) {
    return (
        <div className="editor-container">
            <Editor
                height="100%"
                language={language}
                value={code}
                onChange={(value) => setCode(value ?? "")}
                beforeMount={configureEditorTheme}
                theme="cloud-ai-dark"
                options={{
                    ariaLabel: "Generated code editor",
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
                    wordWrap: "on",
                    tabSize: 4,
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
