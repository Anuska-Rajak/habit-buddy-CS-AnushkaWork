import mimetypes
from datetime import date, datetime, timedelta
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from database import get_connection, init_db
from schemas import (
    CheckRequest,
    CheckResponse,
    HabitCreate,
    HabitResponse,
    StatsResponse,
    WeekDay,
)

# Ensure JS/CSS MIME types work properly on Windows
mimetypes.add_type("text/javascript", ".js")
mimetypes.add_type("text/javascript", ".mjs")
mimetypes.add_type("text/css", ".css")

app = FastAPI(title="Habit Buddy API")

# Allow Angular dev server to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200", "http://127.0.0.1:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create SQLite tables on startup
init_db()

WEEK_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]


# --- Helper Functions (Streak & Week Logic) ---

def get_completed_dates(cursor, habit_id: int) -> set[str]:
    rows = cursor.execute(
        "SELECT completed_date FROM habit_logs WHERE habit_id = ?",
        (habit_id,),
    ).fetchall()
    return {row["completed_date"] for row in rows}


def calculate_streak(completed_dates: set[str]) -> int:
    today = date.today()
    today_str = today.isoformat()
    yesterday_str = (today - timedelta(days=1)).isoformat()

    if today_str in completed_dates:
        current = today
    elif yesterday_str in completed_dates:
        current = today - timedelta(days=1)
    else:
        return 0

    streak = 0
    while current.isoformat() in completed_dates:
        streak += 1
        current -= timedelta(days=1)
    return streak


def get_week_completed_dates(completed_dates: set[str]) -> list[str]:
    today = date.today()
    monday = today - timedelta(days=today.weekday())
    sunday = monday + timedelta(days=6)
    return sorted(
        d for d in completed_dates
        if monday.isoformat() <= d <= sunday.isoformat()
    )


def build_week_days(completed_dates: set[str]) -> list[WeekDay]:
    today = date.today()
    monday = today - timedelta(days=today.weekday())
    result = []
    for i, label in enumerate(WEEK_LABELS):
        d = monday + timedelta(days=i)
        d_str = d.isoformat()
        result.append(
            WeekDay(
                day=label,
                date=d_str,
                done=d_str in completed_dates,
                is_today=(d == today),
                is_future=(d > today),
            )
        )
    return result


# --- API Endpoints ---

@app.get("/habits", response_model=list[HabitResponse])
def list_habits():
    conn = get_connection()
    cursor = conn.cursor()
    habits = cursor.execute("SELECT * FROM habits ORDER BY id DESC").fetchall()

    today_str = date.today().isoformat()
    result = []
    for h in habits:
        dates = get_completed_dates(cursor, h["id"])
        week_dates = get_week_completed_dates(dates)
        result.append(
            HabitResponse(
                id=h["id"],
                name=h["name"],
                created_at=h["created_at"],
                checked_today=today_str in dates,
                current_streak=calculate_streak(dates),
                days_done_this_week=len(week_dates),
                week_days=build_week_days(dates),
            )
        )

    conn.close()
    return result


@app.post("/habits", response_model=HabitResponse, status_code=status.HTTP_201_CREATED)
def create_habit(payload: HabitCreate):
    name = payload.name.strip()

    if len(name) < 1 or len(name) > 40:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Habit name must be between 1 and 40 characters.",
        )

    conn = get_connection()
    cursor = conn.cursor()

    existing = cursor.execute(
        "SELECT id FROM habits WHERE LOWER(name) = LOWER(?)",
        (name,),
    ).fetchone()
    if existing:
        conn.close()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Habit '{name}' already exists.",
        )

    created_at = datetime.now().isoformat(timespec="seconds")
    cursor.execute(
        "INSERT INTO habits (name, created_at) VALUES (?, ?)",
        (name, created_at),
    )
    habit_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return HabitResponse(
        id=habit_id,
        name=name,
        created_at=created_at,
        checked_today=False,
        current_streak=0,
        days_done_this_week=0,
        week_days=build_week_days(set()),
    )


@app.delete("/habits/{habit_id}")
def delete_habit(habit_id: int):
    conn = get_connection()
    cursor = conn.cursor()

    existing = cursor.execute(
        "SELECT id FROM habits WHERE id = ?",
        (habit_id,),
    ).fetchone()
    if not existing:
        conn.close()
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Habit with id {habit_id} not found.",
        )

    cursor.execute("DELETE FROM habits WHERE id = ?", (habit_id,))
    conn.commit()
    conn.close()
    return {"message": "Habit deleted successfully."}


@app.post("/habits/{habit_id}/check", response_model=CheckResponse)
def toggle_habit_check(habit_id: int, payload: Optional[CheckRequest] = None):
    today = date.today()
    today_str = today.isoformat()

    if payload and payload.date:
        try:
            target_date = date.fromisoformat(payload.date)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid date format. Use YYYY-MM-DD.",
            )
        if target_date > today:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot mark a future date as done.",
            )
    else:
        target_date = today

    target_str = target_date.isoformat()

    conn = get_connection()
    cursor = conn.cursor()

    existing = cursor.execute(
        "SELECT id FROM habits WHERE id = ?",
        (habit_id,),
    ).fetchone()
    if not existing:
        conn.close()
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Habit with id {habit_id} not found.",
        )

    log = cursor.execute(
        "SELECT id FROM habit_logs WHERE habit_id = ? AND completed_date = ?",
        (habit_id, target_str),
    ).fetchone()

    if log:
        cursor.execute("DELETE FROM habit_logs WHERE id = ?", (log["id"],))
        checked = False
    else:
        cursor.execute(
            "INSERT INTO habit_logs (habit_id, completed_date) VALUES (?, ?)",
            (habit_id, target_str),
        )
        checked = True

    conn.commit()
    dates = get_completed_dates(cursor, habit_id)
    streak = calculate_streak(dates)
    week_dates = get_week_completed_dates(dates)
    conn.close()

    return CheckResponse(
        habit_id=habit_id,
        date=target_str,
        checked=checked,
        checked_today=(today_str in dates),
        current_streak=streak,
        days_done_this_week=len(week_dates),
        week_days=build_week_days(dates),
    )


@app.get("/habits/{habit_id}/stats", response_model=StatsResponse)
def get_habit_stats(habit_id: int):
    conn = get_connection()
    cursor = conn.cursor()

    existing = cursor.execute(
        "SELECT id FROM habits WHERE id = ?",
        (habit_id,),
    ).fetchone()
    if not existing:
        conn.close()
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Habit with id {habit_id} not found.",
        )

    dates = get_completed_dates(cursor, habit_id)
    week_dates = get_week_completed_dates(dates)
    conn.close()

    return StatsResponse(
        habit_id=habit_id,
        current_streak=calculate_streak(dates),
        days_done_this_week=len(week_dates),
        week_dates=week_dates,
        week_days=build_week_days(dates),
    )


# --- Serve Built Angular Frontend (Single Link) ---

BACKEND_DIR = Path(__file__).resolve().parent


def get_frontend_dist() -> Optional[Path]:
    dist_dir = BACKEND_DIR.parent / "frontend" / "dist"
    if not dist_dir.exists():
        return None
    index_file = next(dist_dir.rglob("index.html"), None)
    return index_file.parent if index_file else None


@app.get("/", include_in_schema=False)
def serve_root():
    dist = get_frontend_dist()
    if dist:
        return FileResponse(dist / "index.html")
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Frontend build not found. Run 'npx.cmd ng build' inside frontend/.",
    )


@app.get("/{full_path:path}", include_in_schema=False)
def serve_frontend(full_path: str):
    dist = get_frontend_dist()
    if not dist:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Frontend build not found. Run 'npx.cmd ng build' inside frontend/.",
        )

    base = dist.resolve()
    candidate = (base / full_path).resolve()
    if candidate.is_relative_to(base) and candidate.is_file():
        return FileResponse(candidate)

    return FileResponse(base / "index.html")