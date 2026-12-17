export interface Habit {
  id: number;
  name: string;
  created_at: string;
  checked_today: boolean;
  current_streak: number;
}

export interface CheckResponse {
  habit_id: number;
  date: string;
  checked: boolean;
  current_streak: number;
}
