# AI Mock Interviewer

> **Draft 1, 6 November 2026.** Project setup is finished. The interview app itself is not built yet. Sections marked **(planned)** describe what we plan to build, not working code.

This is our team project for Mission 3, Task 5. A candidate enters a job title, and an AI interviewer asks them questions one at a time. When the interview ends, the AI gives feedback on their answers.

The app has a React (Vite) frontend, a Node/Express backend and the Google Gemini API. The backend keeps the API key secret, so the key never reaches the browser.

All paths in this README start from the project root, which is the folder that holds `server/` and `Frontend/`.

## Boilerplate installs

These are the installs we started the project with. The packages are already listed in each `package.json`, so you do not need to run these commands again. If you have just cloned the project, go to [Getting started](#getting-started).

### Backend (`server/`)

```powershell
npm install express cors dotenv @google/genai
```

| Package         | Version | What it does                                              |
| --------------- | ------- | --------------------------------------------------------- |
| `express`       | 5.3.0   | Runs the web server and the API route                     |
| `cors`          | 2.8.6   | Lets the browser call the backend from a different origin |
| `dotenv`        | 18.0.9  | Loads `server/.env` into `process.env`                    |
| `@google/genai` | 3.0.0   | Connects to the Google Gemini API                         |

We did not install `nodemon`. Node has a built-in `--watch` option that restarts the server when a file is saved, and `npm run dev` uses it.

### Frontend (`Frontend/`)

Run from the `Frontend/` folder:

```powershell
npm create vite@latest
```

We used `create-vite` 9.3.4 and gave these answers at the prompts:

- **Select a framework:** React
- **Select a variant:** JavaScript
- **Which linter to use?** Oxlint
- **Install with npm and start now?** Yes

Vite created the project and installed the packages in one step, so we did not need a separate `npm install`.

| Package                | Version | What it does                       |
| ---------------------- | ------- | ---------------------------------- |
| `react`                | 19.3.1  | Builds the user interface          |
| `react-dom`            | 19.3.1  | Shows React components in the page |
| `vite`                 | 8.3.6   | Runs the dev server and the build  |
| `@vitejs/plugin-react` | 6.2.1   | Adds React support to Vite         |
| `oxlint`               | 1.91.0  | Checks the code for problems       |
| `@types/react`         | 19.3.0  | Type information for editors       |
| `@types/react-dom`     | 19.3.0  | Type information for editors       |

## Prerequisites

- **Node.js:** Vite needs version 20.19+ or 22.12+. We built the project on 24.20.0.
- **npm:** comes with Node.js. We used 11.19.0.
- **Gemini API key:** create one in [Google AI Studio](https://aistudio.google.com).

## Getting started

1. Clone the repository. _https://github.com/saritajoryder62-design/Mission-03-Ai-interviewer.git_

2. Install the backend packages:

   ```powershell
   cd server
   npm install
   ```

3. Go back to the project root, then install the frontend packages:

   ```powershell
   cd Frontend
   npm install
   ```

4. Create a file called `.env` in the `server/` folder and add your own key:

   ```text
   GEMINI_API_KEY=your_key
   ```

   The `.env` file is not in the repository, so each teammate must create their own.

## Running the app

The app needs two terminals, both started from the project root.

**Terminal 1, backend:**

```powershell
cd server
npm run dev
```

**Terminal 2, frontend:**

```powershell
cd Frontend
npm run dev
```

Open the link Vite shows, usually <http://localhost:5173>.

`server/server.js` is empty for now, so the backend does not listen on port 3000 yet.

## Scripts

| Folder     | Command           | What it does                                    |
| ---------- | ----------------- | ----------------------------------------------- |
| `server/`  | `npm start`       | Starts the backend                              |
| `server/`  | `npm run dev`     | Starts the backend and restarts it on each save |
| `Frontend` | `npm run dev`     | Starts the Vite dev server                      |
| `Frontend` | `npm run build`   | Builds the production files into `dist/`        |
| `Frontend` | `npm run preview` | Serves the production build locally             |
| `Frontend` | `npm run lint`    | Runs `oxlint`                                   |

## Folder structure

```text
project root/
├── .gitignore                  Ignores .env and node_modules in every folder
├── docs/                       Team setup guide (PDF)
├── server/                     Backend
│   ├── server.js               Express server and Gemini call
│   ├── .env                    Your API key (never committed)
│   └── package.json
└── Frontend/                   React app
    ├── .gitignore              Ignores dist, logs and editor files
    ├── index.html
    ├── vite.config.js          Sends /api requests to the backend
    ├── package.json
    ├── public/
    └── src/
        ├── main.jsx            Starts React
        ├── App.jsx             Holds the app state
        ├── App.css             Styles for the whole app
        ├── index.css
        └── components/
            ├── ChatWindow.jsx
            ├── ChatWindow.module.css
            ├── AnswerInput.jsx
            └── AnswerInput.module.css
```

## How it works (planned)

1. The candidate enters a job title and clicks **Start**.
2. React adds a hidden starter message and the first question, "Tell me about yourself.", to its `history` state. Gemini needs the conversation to start with a user message, so the starter message is sent to the AI but not shown on screen.
3. The candidate submits an answer.
4. React sends the job title and full history to `POST /api/interview`.
5. Express sends the conversation and interviewer instructions to Gemini.
6. Express returns the reply, and React adds it to `history` and redraws the chat.
7. Steps 3 to 6 repeat for at least 6 questions. After the final answer, the AI gives feedback.

## Components (planned)

| File              | What it does                                                              |
| ----------------- | ------------------------------------------------------------------------- |
| `App.jsx`         | Holds the state, the job title input and the Start and Restart buttons    |
| `ChatWindow.jsx`  | Shows the messages and "Interviewer is typing...", and scrolls to the end |
| `AnswerInput.jsx` | Holds the answer box and Submit button. Pressing Enter also submits       |

`ChatWindow.jsx` and `AnswerInput.jsx` contain placeholder code for now.

**Styles:** `App.css` holds the styles for the whole app. Each component has its own `.module.css` file for styles that belong only to that component.

## API (planned)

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

Success response:

```json
{ "reply": "What interested you in claims work?" }
```

Error response, with status 500:

```json
{ "error": "AI request failed" }
```

We plan to use the `gemini-2.5-flash` model. Check the Gemini docs for the current model name before building this route.

## Configuration

### Environment variables

| Name             | Where it goes              | Used for                                        |
| ---------------- | -------------------------- | ----------------------------------------------- |
| `GEMINI_API_KEY` | `server/.env`              | Connects the backend to Gemini                  |
| `VITE_API_URL`   | Vercel or Netlify settings | Backend URL for the deployed frontend (planned) |

### Vite proxy

`vite.config.js` forwards every `/api` request to `http://localhost:3000`. This lets React call `/api/interview` during development without CORS problems. The Express server must use port 3000 to match. The proxy works only on your own computer, not on the deployed site.

## Keeping the API key safe

- Keep the key in `server/.env` only. Never put it in React code, because anyone can read code that runs in the browser.
- Never commit `.env`. The root `.gitignore` covers it in every folder.
- Do not paste your key into chat messages, screenshots or slides.
- If a key is exposed, delete it in Google AI Studio and create a new one.

## Project status

### Done

- [x] Folder structure
- [x] Backend and frontend packages installed
- [x] `GEMINI_API_KEY` added to `server/.env` (not yet tested with Gemini)
- [x] Vite proxy added and tested with a temporary backend
- [x] `.gitignore` rules tested
- [x] Backend `start` and `dev` scripts added

### To do

- [ ] Create the team GitHub repository
- [ ] Build `server/server.js` and test it with Postman or Thunder Client
- [ ] Build `App.jsx`
- [ ] Build `ChatWindow.jsx` and `AnswerInput.jsx`
- [ ] Add the styles
- [ ] Tune the system prompt
- [ ] Complete the test checklist below
- [ ] Deploy the backend and frontend

## Test checklist

- [ ] The job title is free text
- [ ] The first message is "Tell me about yourself"
- [ ] The questions react to the candidate's answers
- [ ] The interviewer asks at least 6 questions
- [ ] The final feedback includes tips to improve
- [ ] A different job title gives different questions

## Deployment (planned)

1. Push the project to GitHub. Check that `.env` is not included.
2. Deploy `server/` to Render, and add `GEMINI_API_KEY` in its Environment settings.
3. Deploy `Frontend/` to Vercel or Netlify.
4. Change the frontend fetch URL to `import.meta.env.VITE_API_URL + "/api/interview"`.
5. Set `VITE_API_URL` to your Render URL in the Vercel or Netlify settings.

## Troubleshooting

| Problem                                       | Cause                                                | Fix                                                                             |
| --------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------- |
| `EADDRINUSE` when the backend starts          | Another app is using port 3000                       | Close that app, or press Ctrl+C in its terminal                                 |
| `ReferenceError: defineConfig is not defined` | The imports in `vite.config.js` are missing          | Keep both `import` lines at the top of the file                                 |
| `Cannot find module`                          | Packages are not installed in that folder            | Run `npm install` in both `server/` and `Frontend/`                             |
| `/api` calls fail in the browser              | The backend is not running, or uses a different port | Start the backend on port 3000                                                  |
| The backend cannot connect to Gemini          | `server/.env` is missing, or the key is wrong        | Check the file location and the `GEMINI_API_KEY` name, then restart the backend |

## Team

_Names and roles to be added._
