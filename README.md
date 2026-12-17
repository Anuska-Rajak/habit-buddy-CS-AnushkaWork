# Habit Buddy

Full-stack daily habit tracker built with FastAPI, SQLite, and Angular — featuring input validation, daily check-ins, and streak tracking.

## Features

- Add, view, and delete daily habits
- Input validation (non-empty name, 40-character limit, and duplicate checks)
- One-click daily check-in toggle with live streak count
- Persistent local storage with SQLite

## Tech Stack

- **Backend:** Python, FastAPI, SQLite, Uvicorn
- **Frontend:** Angular (standalone components & signals), TypeScript

## Project Structure

```text
├── backend/
│   ├── database.py
│   ├── main.py
│   ├── schemas.py
│   └── requirements.txt
├── frontend/
└── .gitignore
```

## Run Locally

### Prerequisites

- Python 3
- Node.js & npm
- Angular CLI (`npm install -g @angular/cli`, or use `npx ng serve`)

### 1. Start the Backend (Terminal 1)

```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

*(On macOS/Linux, activate the virtual environment with `source venv/bin/activate`.)*

The API runs at `http://127.0.0.1:8000`. Interactive API docs (Swagger UI) are available at `http://127.0.0.1:8000/docs` while the server is running.

> `habits.db` is created locally when the backend runs and is excluded from Git via `.gitignore`.

### 2. Start the Frontend (Terminal 2)

```powershell
cd frontend
npm install
ng serve
```

Open **`http://localhost:4200`** in your browser *(use `localhost`, not `127.0.0.1`, to match the backend CORS configuration)*.