import { useEffect, useRef } from "react";
import styles from "./ChatWindow.module.css";

function ChatWindow({ history, loading, started }) {
  const endRef = useRef(null);

  // Keep the newest message in view.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [history, loading]);

  const visible = history.filter((m) => !m.hidden);
  const awaitingAnswer =
    started && !loading && visible.at(-1)?.role === "model";

  return (
    <div className={styles.chat} aria-live="polite">
      {!started && (
        <p className={styles.placeholder}>
          Enter a job title and press Start to begin your interview.
        </p>
      )}

      {visible.map((msg, i) => (
        <p key={i} className={styles.message}>
          <span className={styles.speaker}>
            {msg.role === "model" ? "Interviewer:" : "Me:"}
          </span>{" "}
          {msg.text}
        </p>
      ))}

      {loading && (
        <p className={`${styles.message} ${styles.typing}`}>
          Interviewer is typing...
        </p>
      )}

      {awaitingAnswer && (
        <p className={styles.message}>
          <span className={styles.speaker}>Me:</span>
        </p>
      )}

      <div ref={endRef} />
    </div>
  );
}

export default ChatWindow;
