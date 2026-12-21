# Habit Buddy

A full-stack daily habit tracker built with **FastAPI**, **SQLite**, and **Angular**. Create daily habits, toggle completion, track streaks, and review Monday–Sunday progress from either desktop or mobile.

## Features
- Add, list, and delete habits with 1–40 character validation and case-insensitive duplicate checks
- Daily check/undo toggle with automatic streak calculation and 7-day milestone badge
- Monday–Sunday week strip with weekly completion count (`X/7 days`) and past-day backfill support (future days stay locked)
- Loading spinner, empty state, and API-unreachable error banner with retry
- Responsive layout for both laptop and mobile screens
- Single-link local serving (FastAPI serves the built Angular app from `frontend/dist/`)

## Tech Stack
- **Backend:** Python, FastAPI, Pydantic, SQLite
- **Frontend:** Angular (standalone components, Signals, `HttpClient`)

## API Endpoints
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/habits` | List all habits with today's status, streak, and Mon–Sun `week_days` |
| `POST` | `/habits` | Create a new habit (`{"name": "..."}`) |
| `DELETE` | `/habits/{habit_id}` | Delete a habit and its completion logs |
| `POST` | `/habits/{habit_id}/check` | Toggle today (or an optional past `{"date": "YYYY-MM-DD"}`) |
| `GET` | `/habits/{habit_id}/stats` | Get streak, weekly count, completed dates, and `week_days` |

## Run Locally

### 1. Backend (FastAPI + SQLite)
```powershell
cd backend
python -m venv venv
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```
- API base URL: `http://127.0.0.1:8000`
- Swagger UI: `http://127.0.0.1:8000/docs`

### 2. Frontend (Angular Dev Server)
In a second terminal:
```powershell
cd frontend
npm install
npm.cmd start
```
- Open `http://localhost:4200/`

### Single-Link Mode (Optional)
Build Angular once, then run only FastAPI:
```powershell
cd frontend
npx.cmd ng build
```
Then open `http://127.0.0.1:8000/`. To access from a phone on the same Wi-Fi/hotspot, start FastAPI with `uvicorn main:app --reload --host 0.0.0.0 --port 8000` and open `http://<laptop-ipv4>:8000`.

## Screenshots
- **Laptop Dashboard:** `screenshots/laptop-dashboard.png`
- **Phone View:** `screenshots/phone-view.png`
- **Error / Empty States:** `screenshots/laptop-states.png`

## What I Would Improve Next
- Add automated unit and integration tests for streak edge cases (month boundaries, missed days, and duplicate checks) using `pytest` and Angular testing utilities.
- Support editing habit names, archiving habits, and browsing previous weeks instead of only the current Monday–Sunday window.
- Add user authentication and move from local SQLite to PostgreSQL for persistent cloud deployment.
