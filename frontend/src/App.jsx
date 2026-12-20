import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import Home from "./pages/Home";
import Workspace from "./pages/Workspace";
import AIAssistant from "./pages/AIAssistant";
import AIRecommendations from "./pages/AIRecommendations";
import PromptHistory from "./pages/PromptHistory";
import Documentation from "./pages/Documentation";
import { AppStateProvider } from "./context/AppStateContext";
import "./styles/pages.css";

function App() {
    return (
        <AppStateProvider>
            <Navbar />
            <main className="app-main">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/workspace" element={<Workspace />} />
                    <Route path="/ai-assistant" element={<AIAssistant />} />
                    <Route path="/recommendations" element={<AIRecommendations />} />
                    <Route path="/history" element={<PromptHistory />} />
                    <Route path="/documentation" element={<Documentation />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </main>
        </AppStateProvider>
    );
}
export default App;