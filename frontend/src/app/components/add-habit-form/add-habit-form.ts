import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Habit } from '../../models/habit.model';
import { HabitService } from '../../services/habit';

@Component({
  selector: 'app-add-habit-form',
  imports: [FormsModule],
  templateUrl: './add-habit-form.html',
  styleUrl: './add-habit-form.css',
})
export class AddHabitForm {
  private habitService = inject(HabitService);

  @Output() habitAdded = new EventEmitter<Habit>();

  name = signal('');
  errorMessage = signal('');
  submitting = signal(false);

  onNameChange(value: string) {
    this.name.set(value);
    if (this.errorMessage()) {
      this.errorMessage.set('');
    }
  }

  onSubmit() {
    const trimmed = this.name().trim();
    this.errorMessage.set('');

    if (trimmed.length < 1) {
      this.errorMessage.set('Please enter a habit name.');
      return;
    }

    if (trimmed.length > 40) {
      this.errorMessage.set('Habit name must be between 1 and 40 characters.');
      return;
    }

    this.submitting.set(true);
    this.habitService.addHabit(trimmed).subscribe({
      next: (created) => {
        this.name.set('');
        this.submitting.set(false);
        this.habitAdded.emit(created);
      },
      error: (err) => {
        this.submitting.set(false);
        const detail = err?.error?.detail;
        this.errorMessage.set(
          typeof detail === 'string'
            ? detail
            : 'Could not save habit. Make sure FastAPI is running on port 8000.'
        );
      },
    });
  }
}
