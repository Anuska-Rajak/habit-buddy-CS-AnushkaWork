import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CheckResponse, Habit } from '../models/habit.model';

@Injectable({
  providedIn: 'root',
})
export class HabitService {
  private http = inject(HttpClient);
  private apiUrl = 'http://127.0.0.1:8000/habits';

  getHabits(): Observable<Habit[]> {
    return this.http.get<Habit[]>(this.apiUrl);
  }

  addHabit(name: string): Observable<Habit> {
    return this.http.post<Habit>(this.apiUrl, { name });
  }

  toggleCheck(id: number): Observable<CheckResponse> {
    return this.http.post<CheckResponse>(`${this.apiUrl}/${id}/check`, {});
  }

  deleteHabit(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }
}
