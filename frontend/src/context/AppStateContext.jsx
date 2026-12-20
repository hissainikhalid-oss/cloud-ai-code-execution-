import { createContext, useContext, useState } from "react";

const AppStateContext = createContext(null);

export function AppStateProvider({ children }) {
    const [workspace, setWorkspace] = useState({
        prompt: "", language: "python", generatedCode: "", historyId: null,
        userInput: "", output: "", error: "",
    });
    const [assistant, setAssistant] = useState({
        code: "", language: "python", action: "explain", result: "", results: {},
        improvedCode: "", error: "", loading: false,
    });

    return (
        <AppStateContext.Provider value={{ workspace, setWorkspace, assistant, setAssistant }}>
            {children}
        </AppStateContext.Provider>
    );
}

export function useAppState() {
    const value = useContext(AppStateContext);
    if (!value) throw new Error("useAppState must be used inside AppStateProvider");
    return value;
}
