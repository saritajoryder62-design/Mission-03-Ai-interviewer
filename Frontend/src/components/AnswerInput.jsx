import { useEffect, useRef, useState } from "react";
import styles from "./AnswerInput.module.css";

// Browser speech recognition. Chrome and Edge support it; Firefox does not,
// so the mic button is hidden there.
const SpeechRecognition =
  typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);

function MicIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 10v1a7 7 0 0 0 14 0v-1" />
      <line x1="12" y1="18" x2="12" y2="22" />
    </svg>
  );
}

function AnswerInput({ onSubmit, disabled }) {
  const [answer, setAnswer] = useState("");
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState("");
  const recognitionRef = useRef(null);
  const baseTextRef = useRef(""); // text already in the box when the mic was turned on

  function stopListening() {
    recognitionRef.current?.stop();
  }

  function startListening() {
    const recognition = new SpeechRecognition();
    recognition.lang = navigator.language || "en-NZ";
    recognition.continuous = true; // keep listening through pauses
    recognition.interimResults = true; // show words as they are spoken

    baseTextRef.current = answer.trim();
    setMicError("");

    recognition.onresult = (event) => {
      let spoken = "";
      for (const result of event.results) spoken += result[0].transcript;
      const base = baseTextRef.current;
      setAnswer(base ? `${base} ${spoken.trim()}` : spoken.trim());
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setMicError("Microphone access was blocked. Allow it in your browser settings.");
      } else if (event.error === "no-speech") {
        setMicError("Didn't catch that. Try again.");
      } else if (event.error !== "aborted") {
        setMicError("Voice input stopped working. Please type your answer.");
      }
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  }

  function toggleListening() {
    if (listening) stopListening();
    else startListening();
  }

  // Stop the mic while the interviewer replies, and when the component goes away.
  useEffect(() => {
    if (disabled) recognitionRef.current?.abort();
  }, [disabled]);

  useEffect(() => () => recognitionRef.current?.abort(), []);

  function send() {
    const text = answer.trim();
    if (!text || disabled) return;
    recognitionRef.current?.abort();
    onSubmit(text);
    setAnswer("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    send();
  }

  // Enter submits, Shift + Enter adds a new line.
  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  }

  let placeholder = "Type your answer…";
  if (disabled) placeholder = "";
  else if (listening) placeholder = "Listening… speak your answer";

  return (
    <form className={styles.composer} onSubmit={handleSubmit}>
      <label htmlFor="answer" className="sr-only">
        Your answer
      </label>
      <textarea
        id="answer"
        rows="2"
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
      />
      {SpeechRecognition && (
        <button
          type="button"
          className={`${styles.btnMic} ${listening ? styles.listening : ""}`}
          onClick={toggleListening}
          disabled={disabled}
          aria-pressed={listening}
          aria-label={listening ? "Stop voice input" : "Speak your answer"}
          title={listening ? "Stop voice input" : "Speak your answer"}
        >
          <MicIcon />
        </button>
      )}
      <button type="submit" className={styles.btnSubmit} disabled={disabled || !answer.trim()}>
        Submit <span aria-hidden="true">→</span>
      </button>
      {micError && (
        <p className={styles.micError} role="alert">
          {micError}
        </p>
      )}
    </form>
  );
}

export default AnswerInput;
