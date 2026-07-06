import "../../styles/workspace/user-input.css";

function UserInput({ userInput, setUserInput }) {

    return (

        <textarea
            className="user-input"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder={`Example:

5
10

or

John
20`}
        />

    );

}

export default UserInput;