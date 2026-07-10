# EchoLearn — Meeting Analyst

EchoLearn is a FastAPI backend that watches a local Zoom recordings folder, sends new audio to Gemini 2.5 Flash, and automatically turns each lecture into a study guide PDF, a post-class assignment PDF, and a chat companion grounded in that lecture's content.

## What it does

1. **Watches** a local Zoom recordings directory in the background for new `.m4a` files.
2. **Uploads** each new recording to the Gemini API and generates a structured study guide (headers, bullets, analogies/examples extracted from the audio).
3. **Compiles** the study guide into a branded PDF (and mirrors a copy back into the source Zoom folder).
4. **Serves a dashboard** (`/`) listing generated guides and assignments, with a chat panel for follow-up questions.
5. **Answers doubts** via `/api/chat`, grounded in the most recent study guide, in a "human tutor" tone.
6. **Generates post-class assignments** via `/api/assignments/generate`, combining the lesson summary with recent chat history to target areas the student struggled with.

## Requirements

- Python 3.10+
- A Gemini API key
- Dependencies: `fastapi`, `uvicorn`, `google-genai`, `fpdf2`, `pydantic`, `python-dotenv`

```bash
pip install fastapi uvicorn google-genai fpdf2 pydantic python-dotenv
```

## Setup

1. Clone/copy this folder.
2. Create a `.env` file in the project root:
   ```
   GEMINI_API_KEY=your_key_here
   ```
   (`.env` is already listed in `.gitignore` — never commit it.)
3. Update `get_zoom_folder_path()` in `main.py` if your Zoom recordings live somewhere other than the default path — it's currently hardcoded for a specific machine.
4. Run the server:
   ```bash
   uvicorn main:app --reload     
   ```
5. Open `http://localhost:8000` for the dashboard. Note: Pay attention to the port on which the project is hosted and accordingly modify this link.

The Vite frontend (if used separately) expects this backend on `http://localhost:8000` and is configured to allow CORS from `http://localhost:5173`.

## Project structure

```
Meeting Analyst/
├── main.py                  # FastAPI app — pipeline, API routes, dashboard HTML
├── .env                     # GEMINI_API_KEY (not committed)
├── .gitignore
├── storage/                 # Generated PDFs, summaries, chat history (runtime output)
├── package.json             # stray Node dependency (cors) — not required for the Python backend
└── __pycache__/
```

## API endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/` | Dashboard UI |
| POST | `/api/chat` | Ask a question grounded in the latest study guide |
| POST | `/api/assignments/generate` | Generate a post-class assignment PDF from the latest summary + chat history |
| GET | `/api/files` | List generated study guides and assignments |
| DELETE | `/api/files/{filename}` | Delete a generated PDF (and its paired summary, if applicable) |

## Known issues / in progress

- **PDF text wrapping**: `_safe_wrap_lines` / `_print_safe` were introduced to pre-measure text width and prevent overflow off the page edge; some recent revisions simplified `_print_safe` back to relying on fpdf's native `multi_cell` wrapping — verify this still handles long unbroken tokens (URLs, code) safely before relying on it.
- **Duplicate delete route**: `@app.delete("/api/files/{filename}")` was defined twice in earlier versions — only the first registered route is actually used by FastAPI; confirm this has been cleaned up to a single definition.
- **Hardcoded Windows path**: `get_zoom_folder_path()` returns a literal `C:\Users\...` path — fine for local single-machine use, but not portable.
- **Threading**: the background watcher thread starts at import time, so `uvicorn --reload` restarts will spin up a new thread each time.

## Notes

- Gemini calls run through `generate_content_safe()`, which retries generation (up to 8 attempts) and scores each response for signs of truncation/malformation, keeping the least-malformed result.
- Thinking tokens are explicitly disabled (`thinking_budget=0`) for Gemini 2.5 Flash calls, since they were otherwise silently consuming the output token budget.
- The link for the frontend must be checked and verified if there are any changes to the port on which it is hosted.
- API key and zoom destination folder are part of the .env file which is included in gitignore. Make the required changes there to easily run the code.