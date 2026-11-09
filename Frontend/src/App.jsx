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

  return (
    <main className="backdrop">
      <section className="card">
        <h1 className="title">AI Mock Interviewer</h1>

        <form className="job-row" onSubmit={handleStart}>
          <label htmlFor="job-title">Job Title:</label>
          <input
            id="job-title"
            className="input"
            type="text"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            placeholder="e.g. Junior Developer"
            disabled={started}
          />
          {started ? (
            <button type="button" className="button button-secondary" onClick={handleRestart}>
              Restart
            </button>
          ) : (
            <button type="submit" className="button" disabled={!jobTitle.trim()}>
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
    </main>
  );
}

export default App;
