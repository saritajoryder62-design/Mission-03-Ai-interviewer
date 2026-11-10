import { useEffect, useRef } from "react";
import styles from "./ChatWindow.module.css";

function Message({ role, children, className = "" }) {
  const isUser = role === "user";
  return (
    <div className={`${styles.msg} ${isUser ? styles.msgUser : styles.msgAi}`}>
      <div className={styles.avatar} aria-hidden="true">
        {isUser ? "Me" : "AI"}
      </div>
      <div className={styles.msgBody}>
        <span className={styles.speaker}>{isUser ? "You" : "Interviewer"}</span>
        <div className={`${styles.bubble} ${className}`}>{children}</div>
      </div>
    </div>
  );
}

function ChatWindow({ history, loading, started }) {
  const windowRef = useRef(null);

  // Keep the newest message in view/scroll down when new messages appear automatically
  useEffect(() => {
    const el = windowRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [history, loading]);

  const visible = history.filter((m) => !m.hidden);
  const awaitingAnswer = started && !loading && visible.at(-1)?.role === "model";

  return (
    <div ref={windowRef} className={styles.chatWindow} aria-live="polite">
      {!started && (
        <p className={styles.placeholder}>
          Enter a job title and press Start to begin your interview.
        </p>
      )}

      {visible.map((msg, i) => (
        <Message key={i} role={msg.role}>
          {msg.text}
        </Message>
      ))}

      {loading && (
        <Message role="model" className={styles.typing}>
          Interviewer is typing…
        </Message>
      )}

      {awaitingAnswer && (
        <p className={styles.waiting}>Interviewer is waiting for your answer…</p>
      )}
    </div>
  );
}

export default ChatWindow;
