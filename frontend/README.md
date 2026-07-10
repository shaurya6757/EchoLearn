# Concept Visualization Application

An interactive React app for visualizing and exploring technical/academic concepts, built as part of the EchoLearn ecosystem. It pairs a topic-driven UI with p5.js sketches and Plotly charts to turn abstract concepts into interactive visuals, and includes a Custom Visual Generator for building visualizations on demand.

## Tech Stack

- **React 19** + **Vite 8** — UI and build tooling
- **p5.js** — creative-coding / canvas-based visualizations
- **Plotly.js** (`react-plotly.js`) — interactive charts and plots
- **ESLint** — linting (React Hooks + React Refresh plugins)

## Features

- **Topic selection interface** — pick a concept to explore before diving into visuals or follow-up questions
- **Custom Visual Generator** — the default sub-tab for building/generating visualizations tailored to a chosen topic
- **Follow-up doubt bar** — appears after a topic is selected, for asking clarifying questions grounded in the current concept
- Combines p5.js sketches (for dynamic/animated concept visuals) with Plotly (for data-driven charts)

## Project Structure

```
Concept Visualization Application/
├── index.html
├── vite.config.js
├── package.json
├── .env                  # environment variables (not committed)
├── .gitignore
└── src/
    ├── main.jsx          # app entry point
    ├── App.jsx           # main application component
    ├── App.css
    ├── index.css
    └── assets/
```

## Getting Started

### Prerequisites
- Node.js (LTS recommended)
- The companion FastAPI backend (Meeting Analyst / EchoLearn) running locally, since the dev server proxies `/api` requests to it

### Install dependencies
```bash
npm install
```

### Configure environment variables
Create/update `.env` in the project root with any required keys (e.g. API keys or backend URLs used by the app). Do not commit this file — it's already excluded via `.gitignore`.

### Run the dev server
```bash
npm run dev
```
By default, Vite proxies any `/api/*` requests to `http://localhost:8000`, so make sure the backend is running there first.

## Backend Integration

This app expects a backend API server (the EchoLearn / Meeting Analyst FastAPI service) running on `http://localhost:8000`. All `/api` calls made from the frontend during development are proxied there via `vite.config.js`. Update the proxy target if your backend runs elsewhere.

## Notes

- `node_modules` is git-ignored — reinstall via `npm install` rather than relying on any zipped copies.
- Keep `.env` out of version control; only share required variable names (e.g. via a `.env.example`) if collaborating with others.
- To change the target port of the backend access the vite.config.js file.
