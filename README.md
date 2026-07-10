# EchoLearn

EchoLearn turns Zoom class/meeting recordings into structured study material. It has two parts that work together:

- **`backend/`** — FastAPI service (Meeting Analyst) that watches a local Zoom recordings folder, sends new audio to Gemini 2.5 Flash, generates study-guide PDFs and assignments, and exposes a chat API for follow-up questions.
- **`frontend/`** — React + Vite app (Concept Visualization Application) that provides the topic-selection UI, the Custom Visual Generator, and the doubt/follow-up chat bar, and calls the backend over `/api`.

The frontend talks to the backend entirely through HTTP calls proxied at `/api` during development — they're two separate running processes, not one build.

## How the two halves connect

```
frontend (Vite, localhost:5173)  --/api/*-->  backend (FastAPI, localhost:8000)
```

- `frontend/vite.config.js` proxies any `/api/*` request to `http://localhost:8000`. If you ever run the backend on a different host/port, update the proxy target there.
- The backend's CORS middleware (`main.py`) explicitly whitelists the frontend's dev origin:
  ```python
  app.add_middleware(
      CORSMiddleware,
      allow_origins=["http://localhost:5173"],
      allow_credentials=True,
      allow_methods=["*"],
      allow_headers=["*"],
  )
  ```
  **If you change the frontend's port, or deploy it somewhere else (e.g. a real domain), you must add that origin to `allow_origins` in `backend/main.py`, or every request from the frontend will be blocked by the browser.** For multiple environments, use a list, e.g. `["http://localhost:5173", "https://your-deployed-frontend.com"]`.

## Setup (from scratch, any system)

### Prerequisites
- Python 3.10+
- Node.js (LTS)
- A Gemini API key ([Google AI Studio](https://aistudio.google.com/))

### 1. Clone the repo
```powershell
git clone https://github.com/<your-username>/<repo-name>.git
cd <repo-name>
```

### 2. Backend setup
```powershell
cd backend
pip install -r requirements.txt   # create this file with `pip freeze > requirements.txt` if it doesn't exist yet
```

Create `backend/.env`:
```
GEMINI_API_KEY=your_actual_key_here
```
`main.py` loads this via `python-dotenv` (`load_dotenv()`), so nothing else needs to change. **Never commit this file** — it's already excluded in `.gitignore`.

Check/update the Zoom recordings folder path in `main.py` (`get_zoom_folder_path()`) — this is currently a hardcoded local path and will need to match wherever Zoom saves recordings on the machine you're running this on.

Run the backend:
```powershell
uvicorn main:app --reload --port 8000
```

### 3. Frontend setup
```powershell
cd ..\frontend
npm install
```

Create `frontend/.env`:
```
VITE_GEMINI_API_KEY=your_actual_key_here
```
Vite only exposes env variables to client-side code if they're prefixed with `VITE_` — this is a Vite security feature, not a naming preference. In `App.jsx` this is read via `import.meta.env.VITE_GEMINI_API_KEY`. Do not commit this file either.

**Exposure warning:** any `VITE_`-prefixed variable gets baked directly into the built JS bundle and shipped to the browser — it is **not** secret at runtime, even though it's not committed to git. Anyone using the deployed app can extract it via dev tools or view-source. This is fine for local development, but if this app is ever deployed publicly, calls that need the Gemini key should go through `backend/` (which keeps `GEMINI_API_KEY` server-side only) instead of calling Gemini directly from the frontend.

Run the frontend:
```powershell
npm run dev
```
Open the URL Vite prints (default `http://localhost:5173`).

### 4. Using it
With both running, open the frontend in your browser. New recordings dropped into the configured Zoom folder are picked up automatically by the backend's watcher thread (polls every 8s), processed into a study guide PDF, and become available through the frontend UI and chat.

## Things to check before running on a new machine

- `backend/.env` exists with a valid `GEMINI_API_KEY` (get a fresh one if the old key was ever exposed/committed)
- `frontend/.env` exists with `VITE_GEMINI_API_KEY` set, if the frontend calls Gemini directly anywhere
- If deploying publicly, confirm the frontend isn't calling Gemini directly with `VITE_GEMINI_API_KEY` — that key would be visible to anyone using the deployed site
- `backend/main.py`'s Zoom folder path matches this machine's actual recordings directory
- `backend/main.py`'s `allow_origins` includes whatever origin the frontend is actually running on
- `frontend/vite.config.js`'s proxy target matches wherever the backend is actually running
- Both `.env` files are present locally but **not** tracked by git (`git status` should not show them)
- `backend/storage/` exists (created automatically on first run) — this is where generated PDFs and chat history live locally, and is gitignored

## Project structure

```
EchoLearn-Project/
├── README.md              # this file
├── .gitignore
├── backend/                # FastAPI service (Meeting Analyst)
│   ├── main.py
│   ├── .env                # not committed
│   └── storage/             # generated PDFs, chat logs (gitignored)
└── frontend/                # React + Vite app (Concept Visualization Application)
    ├── src/
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── ...
    ├── vite.config.js
    └── .env                 # not committed
```
