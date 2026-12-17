from pydantic import BaseModel


class HabitCreate(BaseModel):
    name: str


class HabitResponse(BaseModel):
    id: int
    name: str
    created_at: str
    checked_today: bool
    current_streak: int


class CheckResponse(BaseModel):
    habit_id: int
    date: str
    checked: bool
    current_streak: int


class StatsResponse(BaseModel):
    habit_id: int
    current_streak: int
    days_done_this_week: int
    week_dates: list[str]