import { useState } from "react";
import "../../styles/workspace/how-to-use.css";

function HowToUse() {

    const [open, setOpen] = useState(false);

    return (

        <div className="how-to-use">

            <div
                className="how-header"
                onClick={() => setOpen(!open)}
            >
                <h3>📖 How to Use</h3>

                <span>{open ? "▲" : "▼"}</span>
            </div>

            {open && (

                <div className="how-content">

                    <ol>

                        <li>Describe your program in simple English.</li>

                        <li>Select your programming language.</li>

                        <li>Click <b>Generate Code</b>.</li>

                        <li>Edit the generated code if needed.</li>

                        <li>Enter program input (if required).</li>

                        <li>Click <b>Run Code</b>.</li>

                        <li>View the execution result below.</li>

                    </ol>

                </div>

            )}

        </div>

    );

}

export default HowToUse;