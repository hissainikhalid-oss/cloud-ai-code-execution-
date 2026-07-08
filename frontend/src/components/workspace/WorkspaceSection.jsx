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

            <div className="workspace-grid">

                <div className="code-panel">

                    <h3>Generated Code</h3>

                    <p>
                        Review or edit the generated code before execution.
                    </p>

                    <CodeEditor
                        code={code}
                        setCode={setCode}
                        language={language}
                    />

                </div>

                <div className="input-panel">

                    <h3>Program Input</h3>

                    <p>
                        Enter values that your program requires during execution.
                    </p>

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