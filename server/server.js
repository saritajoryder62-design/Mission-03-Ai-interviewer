// 1. Load server/.env into process.env (this is how we get GEMINI_API_KEY)
//    dotenv looks for .env in the folder you start from, so run the server from server/
require("dotenv").config();

// 2. Bring in the packages
const express = require("express");
const cors = require("cors");
const { GoogleGenAI } = require("@google/genai"); // Google's official Gemini package

// 3. Create the app and the Gemini client
const app = express();

// The key is read from process.env here. It stays on the server and never reaches the browser.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// 4. Middleware: runs on every request, before the routes
app.use(cors());         // lets the browser call this server from another address
app.use(express.json()); // turns the JSON body into req.body

// 5. Test route: proves the server is running
app.get("/", (req, res) => {
  res.send(" ✌️Interview API is running");
});

// 6. Interview route: the frontend sends the job title and chat history here
//    "async" lets us use "await" to wait for Gemini's reply
app.post("/api/interview", async (req, res) => {
  // req.body is undefined if the request has no JSON body, so fall back to {}
  const { jobTitle, history } = req.body || {};

  // 6a. Check the request has what we need.
  //     history must be a list (array) with at least one message, because Gemini rejects an empty chat.
  if (!jobTitle || !Array.isArray(history) || history.length === 0) {
    return res.status(400).json({ error: "jobTitle and history are required" });
  }

  // 6b. Change each message from the frontend's format into Gemini's format.
  //     Frontend: { role: "user", text: "Hi", hidden: true }
  //     Gemini:   { role: "user", parts: [{ text: "Hi" }] }
  //     The "hidden" flag is only for the screen, so we leave it out.
  //     role is "user" for the candidate and "model" for the AI.
  const contents = history.map((item) => ({
    role: item.role,
    parts: [{ text: item.text }],
  }));

  // 6c. Rules for the interviewer. Gemini follows these for the whole conversation.
  const instructions =
    `You are a job interviewer for the role "${jobTitle}". ` +
    "Ask one question at a time and wait for the answer. " +
    "Ask at least 6 questions. After the final answer, " +
    "give feedback on how well the candidate answered and how to improve.";

  try {
    // 6d. Send the whole conversation and the rules to Gemini, and wait for its reply.
    //     Gemini does not remember earlier requests, so the frontend sends the full history every time.
    //     gemini-3.5-flash was the newest model that answered reliably in testing (3.8 was overloaded).
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: { systemInstruction: instructions },
    });

    // 6e. Send Gemini's reply back to the frontend in the shape it expects: { reply: "..." }
    res.json({ reply: response.text });
  } catch (err) {
    // Something went wrong talking to Gemini (bad key, no internet, model busy).
    // Log the details here in the terminal, but only send a simple message to the browser.
    console.error(err);
    res.status(500).json({ error: "AI request failed" });
  }
});

// 7. Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
