import { useState } from "react";
import styles from "./AnswerInput.module.css";

function AnswerInput({ onSubmit, disabled }) {
  const [answer, setAnswer] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const text = answer.trim();
    if (!text || disabled) return;
    onSubmit(text);
    setAnswer("");
  }

  // Using a form means pressing Enter in the input also submits.
  return (
    <form className={styles.row} onSubmit={handleSubmit}>
      <input
        className={`input ${styles.answer}`}
        type="text"
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder={disabled ? "" : "Type your answer..."}
        aria-label="Your answer"
        disabled={disabled}
      />
      <button
        type="submit"
        className={`button ${styles.submit}`}
        disabled={disabled || !answer.trim()}
      >
        Submit
      </button>
    </form>
  );
}

export default AnswerInput;
