import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CheckResponse, Habit, StatsResponse } from '../models/habit.model';

@Injectable({
  providedIn: 'root',
})
export class HabitService {
  private http = inject(HttpClient);
  private apiUrl =
    window.location.port === '4200'
      ? `http://${window.location.hostname}:8000/habits`
      : '/habits';

  getHabits(): Observable<Habit[]> {
    return this.http.get<Habit[]>(this.apiUrl);
  }

  addHabit(name: string): Observable<Habit> {
    return this.http.post<Habit>(this.apiUrl, { name });
  }

  toggleCheck(id: number, targetDate?: string): Observable<CheckResponse> {
    const body = targetDate ? { date: targetDate } : {};
    return this.http.post<CheckResponse>(`${this.apiUrl}/${id}/check`, body);
  }

  deleteHabit(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }

  getStats(id: number): Observable<StatsResponse> {
    return this.http.get<StatsResponse>(`${this.apiUrl}/${id}/stats`);
  }
}
