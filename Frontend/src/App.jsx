import { useState } from "react";
import ChatWindow from "./components/ChatWindow.jsx";
import AnswerInput from "./components/AnswerInput.jsx";
import "./App.css";

const FIRST_QUESTION = "Tell me about yourself.";

function App() {
  const [jobTitle, setJobTitle] = useState("");
  const [history, setHistory] = useState([]);
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleStart(e) {
    e.preventDefault();
    const title = jobTitle.trim();
    if (!title) return;

    // Gemini needs the conversation to start with a user message,
    // so this starter is sent to the AI but not shown on screen.
    setHistory([
      { role: "user", text: `I'm ready for my interview for ${title}.`, hidden: true },
      { role: "model", text: FIRST_QUESTION },
    ]);
    setStarted(true);
    setError("");
  }

  function handleRestart() {
    setHistory([]);
    setStarted(false);
    setLoading(false);
    setError("");
  }

  async function handleSubmit(answer) {
    const newHistory = [...history, { role: "user", text: answer }];
    setHistory(newHistory);
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobTitle: jobTitle.trim(), history: newHistory }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "AI request failed");

      setHistory([...newHistory, { role: "model", text: data.reply }]);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Number of interviewer messages shown so far, for the status label.
  const questionNumber = history.filter((m) => m.role === "model").length;

  return (
    <div className="page">
      <main className="interviewer">
        <header className="interviewer-header">
          <div>
            <span className="eyebrow">Mission 3 · Interview practice</span>
            <h1>AI Mock Interviewer</h1>
            <p className="subtitle">
              Answer each question as you would in a real interview. Feedback arrives at the end.
            </p>
          </div>
          {started && (
            <button type="button" className="btn-restart" onClick={handleRestart}>
              <span aria-hidden="true">↻</span> Restart
            </button>
          )}
        </header>

        <section className="card">
          <form className="job-bar" onSubmit={handleStart}>
            <label htmlFor="job">Job title</label>
            <input
              id="job"
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g. Junior Developer"
              disabled={started}
            />
            {started ? (
              <span className="status">
                <span className="dot" />
                Question {questionNumber}
              </span>
            ) : (
              <button type="submit" className="btn-start" disabled={!jobTitle.trim()}>
                Start
              </button>
            )}
          </form>

          <ChatWindow history={history} loading={loading} started={started} />

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <AnswerInput onSubmit={handleSubmit} disabled={!started || loading} />
        </section>

        <p className="hint">Press Enter to submit · Shift + Enter for a new line</p>
      </main>
    </div>
  );
}

export default App;
