import { useNavigate } from "react-router-dom";
import "../../styles/home/hero.css";

function Hero() {

    const navigate = useNavigate();

    return (
        <section className="hero">

            <h1>
                Cloud AI Code Generation & Execution System
            </h1>

            <p>
                Generate code, execute programs, understand programming
                concepts, and interact with an AI assistant — all in one place.
            </p>

            <div className="hero-buttons">
                <button onClick={() => navigate("/workspace")}>
                    Start Coding
                </button>

                <button onClick={() => navigate("/documentation")}>
                    Documentation
                </button>
            </div>

        </section>
    );
}

export default Hero;