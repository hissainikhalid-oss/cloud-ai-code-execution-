import CodeEditor from "./CodeEditor";
import UserInput from "./UserInput";

import "../../styles/workspace/workspace-section.css";

function WorkspaceSection({
    code,
    setCode,
    language,
    userInput,
    setUserInput,
}) {

    return (

        <section className="workspace-section">

            <h2>Generated Code & Input</h2>

            <div className="workspace-panels">

                <div className="code-panel">

                    <h3>Generated Code</h3>

                    <CodeEditor
                        code={code}
                        setCode={setCode}
                        language={language}
                    />

                </div>

                <div className="input-panel">

                    <h3>Program Input</h3>

                    <UserInput
                        userInput={userInput}
                        setUserInput={setUserInput}
                    />

                </div>

            </div>

        </section>

    );

}

export default WorkspaceSection;