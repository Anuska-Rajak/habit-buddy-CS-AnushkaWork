import { Component, OnInit, inject, signal } from '@angular/core';
import { Habit } from './models/habit.model';
import { HabitService } from './services/habit';
import { AddHabitForm } from './components/add-habit-form/add-habit-form';
import { HabitCard } from './components/habit-card/habit-card';

@Component({
  selector: 'app-root',
  imports: [AddHabitForm, HabitCard],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private habitService = inject(HabitService);

  habits = signal<Habit[]>([]);
  loading = signal(true);
  apiError = signal('');

  ngOnInit() {
    this.loadHabits();
  }

  loadHabits() {
    this.loading.set(true);
    this.apiError.set('');
    this.habitService.getHabits().subscribe({
      next: (data) => {
        this.habits.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.apiError.set(
          'Unable to reach the Habit Buddy API. Check that FastAPI is running on port 8000.'
        );
        this.loading.set(false);
      },
    });
  }

  onHabitAdded(newHabit: Habit) {
    this.apiError.set('');
    this.habits.update((list) => [newHabit, ...list]);
  }

  onToggleHabit(habitId: number) {
    this.habitService.toggleCheck(habitId).subscribe({
      next: (res) => {
        this.apiError.set('');
        this.habits.update((list) =>
          list.map((h) =>
            h.id === habitId
              ? { ...h, checked_today: res.checked, current_streak: res.current_streak }
              : h
          )
        );
      },
      error: () => {
        this.apiError.set('Could not update habit status. Please try again.');
      },
    });
  }

  onDeleteHabit(habitId: number) {
    this.habitService.deleteHabit(habitId).subscribe({
      next: () => {
        this.apiError.set('');
        this.habits.update((list) => list.filter((h) => h.id !== habitId));
      },
      error: () => {
        this.apiError.set('Could not delete habit. Please try again.');
      },
    });
  }
}
