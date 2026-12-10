# AI Mock Interviewer

Practise a job interview with an AI interviewer. Type in any job title, answer seven questions one at a time (by typing or by speaking), and get a score out of 10 with feedback at the end.

Team project for **Mission Ready, Level 5, Mission 3 (Task 5)**. Built with React (Vite), Node.js/Express and the Google Gemini API. The Gemini API key stays on the server and never reaches the browser.

## Features

- **Any job title.** The interviewer writes questions for the role you enter, such as "Junior Developer" or "Claims Assessor".
- **Seven questions, one at a time.** It always opens with "Tell me about yourself.", then asks six more that cover skills, strengths, a past situation, a problem you could face, why you want the job, and how you keep learning.
- **Follow-up questions.** Each question builds on your earlier answers.
- **Feedback at the end.** A score out of 10, two strengths, two things to improve, and an example of a stronger answer.
- **Voice answers.** In Chrome and Edge, press the mic button and speak your answer.
- **Stays on topic.** The interviewer refuses off-topic requests, asks again if an answer doesn't make sense, and won't reveal or change its instructions.
- **Reliable replies.** If one Gemini model is busy or out of free quota, the server tries a backup model, and shows a clear message if both fail.

## How to use it

1. Type a job title and press **Start**.
2. Read the question, then type your answer (or press the mic and speak).
3. Press **Enter** to submit. **Shift + Enter** adds a new line.
4. Keep answering until the interviewer gives you feedback.
5. Press **Restart** to try another job title.

## Getting started

### Prerequisites

- **Node.js** 20.19+ or 22.12+ (Vite needs it). We built the project on Node 24.
- A **Gemini API key** from [Google AI Studio](https://aistudio.google.com).

### 1. Clone and install

```bash
git clone https://github.com/saritajoryder62-design/Mission-03-Ai-interviewer.git
cd Mission-03-Ai-interviewer

cd server
npm install
cd ../Frontend
npm install
```

### 2. Add your API key

Create a file called `.env` in the `server/` folder:

```text
GEMINI_API_KEY=your_key
```

`.env` is in `.gitignore`, so it is never committed. Each person needs their own.

### 3. Run the app

The app needs two terminals, both started from the project root.

**Terminal 1, backend** (runs on <http://localhost:3000>):

```bash
cd server
npm run dev
```

**Terminal 2, frontend:**

```bash
cd Frontend
npm run dev
```

Open the link Vite shows, usually <http://localhost:5173>. Vite forwards every `/api` request to the backend on port 3000, so there are no CORS problems during development.

## Scripts

| Folder      | Command           | What it does                                    |
| ----------- | ----------------- | ----------------------------------------------- |
| `server/`   | `npm start`       | Starts the backend                              |
| `server/`   | `npm run dev`     | Starts the backend and restarts it on each save |
| `Frontend/` | `npm run dev`     | Starts the Vite dev server                      |
| `Frontend/` | `npm run build`   | Builds the production files into `dist/`        |
| `Frontend/` | `npm run preview` | Serves the production build locally             |
| `Frontend/` | `npm run lint`    | Runs Oxlint                                     |

## How it works

1. The candidate enters a job title and presses **Start**.
2. React adds a hidden starter message and the first question, "Tell me about yourself.", to its `history` state. Gemini needs a conversation to start with a user message, so the starter is sent to the AI but not shown on screen.
3. The candidate submits an answer. React sends the job title and the full history to `POST /api/interview`.
4. Express checks the request, then sends the conversation and the interviewer's instructions to Gemini.
5. Express returns the reply, and React adds it to the chat.
6. Steps 3 to 5 repeat until the interviewer gives feedback.

Gemini does not remember earlier requests, so the frontend sends the whole conversation every time.

## API

### `POST /api/interview`

Request body:

```json
{
  "jobTitle": "Claims Assessor",
  "history": [
    { "role": "user", "text": "I'm ready for my interview for Claims Assessor.", "hidden": true },
    { "role": "model", "text": "Tell me about yourself." },
    { "role": "user", "text": "I have three years of experience in customer service." }
  ]
}
```

`role` is `"user"` for the candidate and `"model"` for the AI.

Success response, status `200`:

```json
{ "reply": "What skills do you think matter most when assessing a claim?" }
```

Errors return `{ "error": "<message>" }`:

| Status | When it happens                                                                           |
| ------ | ----------------------------------------------------------------------------------------- |
| `400`  | `jobTitle` or `history` is missing, the job title has no letters, a message is invalid, or the history has more than 40 messages |
| `429`  | The free daily Gemini limit is used up on every model                                     |
| `503`  | Gemini is too busy right now                                                              |
| `500`  | Any other AI error                                                                        |

To protect the free quota, the server cuts job titles to 100 characters and each message to 2,000 characters.

Test that the server is running with `GET /`, which returns "Interview API is running".

### Models

The server tries `gemini-3.5-flash-lite` first because it is fastest, then `gemini-3.5-flash` as a backup. Thinking is set to `LOW`, which brought replies down to about 2 to 3 seconds, and each request times out after 30 seconds.

## Folder structure

```text
Mission-03-Ai-interviewer/
├── .gitignore                  Ignores .env and node_modules in every folder
├── docs/                       Team setup guide and meeting notes (PDF)
├── server/                     Backend
│   ├── server.js               Express server, request checks and the Gemini call
│   ├── .env                    Your API key (never committed)
│   └── package.json
└── Frontend/                   React app
    ├── index.html
    ├── vite.config.js          Sends /api requests to the backend
    ├── package.json
    └── src/
        ├── main.jsx            Starts React
        ├── App.jsx             Job title, Start/Restart, state and the API call
        ├── App.css             Styles for the whole app
        └── components/
            ├── ChatWindow.jsx  Shows the messages and "Interviewer is typing…"
            └── AnswerInput.jsx Answer box, Enter to submit, and the mic button
```

Each component has its own `.module.css` file.

## Tech stack

| Area     | Technology                                    |
| -------- | --------------------------------------------- |
| Frontend | React 19, Vite 8, CSS Modules, Web Speech API |
| Backend  | Node.js, Express 5, cors, dotenv              |
| AI       | Google Gemini (`@google/genai`)               |
| Linting  | Oxlint                                        |

## Keeping the API key safe

- The key lives only in `server/.env` and is read by the server. It is never in the React code, because anyone can read code that runs in the browser.
- `.env` is never committed. The root `.gitignore` covers it in every folder.
- If a key is ever exposed, delete it in Google AI Studio and create a new one.

## Troubleshooting

| Problem                                | Cause                                                | Fix                                                                             |
| -------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------- |
| `EADDRINUSE` when the backend starts   | Another app is using port 3000                       | Close that app, or press Ctrl+C in its terminal                                 |
| `Cannot find module`                   | Packages are not installed in that folder            | Run `npm install` in both `server/` and `Frontend/`                             |
| `/api` calls fail in the browser       | The backend is not running, or uses a different port | Start the backend on port 3000                                                  |
| "AI request failed"                    | `server/.env` is missing, or the key is wrong        | Check the file location and the `GEMINI_API_KEY` name, then restart the backend |
| "Daily AI limit reached"               | The free Gemini quota is used up                     | Try again tomorrow, or use a different key                                      |
| No mic button                          | The browser has no speech recognition (e.g. Firefox) | Use Chrome or Edge, or type your answer                                         |

## Next steps

- Deploy the backend (for example to Render) and the frontend (Vercel or Netlify), using a `VITE_API_URL` setting for the backend address.
- Add automated tests for the API route.

## Team

- **Sarita-Jo Ryder**
