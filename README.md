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