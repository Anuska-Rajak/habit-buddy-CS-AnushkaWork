export interface WeekDay {
  day: string;
  date: string;
  done: boolean;
  is_today: boolean;
  is_future: boolean;
}

export interface Habit {
  id: number;
  name: string;
  created_at: string;
  checked_today: boolean;
  current_streak: number;
  days_done_this_week: number;
  week_days: WeekDay[];
}

export interface CheckResponse {
  habit_id: number;
  date: string;
  checked: boolean;
  checked_today: boolean;
  current_streak: number;
  days_done_this_week: number;
  week_days: WeekDay[];
}

export interface StatsResponse {
  habit_id: number;
  current_streak: number;
  days_done_this_week: number;
  week_dates: string[];
  week_days: WeekDay[];
}
