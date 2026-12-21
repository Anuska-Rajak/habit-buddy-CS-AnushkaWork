from typing import Optional
from pydantic import BaseModel


class WeekDay(BaseModel):
    day: str
    date: str
    done: bool
    is_today: bool
    is_future: bool


class HabitCreate(BaseModel):
    name: str


class CheckRequest(BaseModel):
    date: Optional[str] = None


class HabitResponse(BaseModel):
    id: int
    name: str
    created_at: str
    checked_today: bool
    current_streak: int
    days_done_this_week: int
    week_days: list[WeekDay]


class CheckResponse(BaseModel):
    habit_id: int
    date: str
    checked: bool
    checked_today: bool
    current_streak: int
    days_done_this_week: int
    week_days: list[WeekDay]


class StatsResponse(BaseModel):
    habit_id: int
    current_streak: int
    days_done_this_week: int
    week_dates: list[str]
    week_days: list[WeekDay]