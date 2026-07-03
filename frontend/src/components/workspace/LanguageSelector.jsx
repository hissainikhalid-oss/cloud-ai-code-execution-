import "../../styles/workspace/language.css";

function LanguageSelector({ language, setLanguage }) {
    return (
        <div className="language-box">
            <h2>Programming Language</h2>

            <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
            >
                <option value="python">Python</option>
                <option value="c">C</option>
                <option value="cpp">C++</option>
                <option value="java">Java</option>
            </select>
        </div>
    );
}

export default LanguageSelector;