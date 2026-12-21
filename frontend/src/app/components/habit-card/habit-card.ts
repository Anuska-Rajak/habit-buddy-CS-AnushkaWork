import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  signal,
} from '@angular/core';
import { Habit } from '../../models/habit.model';
import { WeekStrip } from '../week-strip/week-strip';

@Component({
  selector: 'app-habit-card',
  imports: [WeekStrip],
  templateUrl: './habit-card.html',
  styleUrl: './habit-card.css',
})
export class HabitCard implements OnChanges, OnDestroy {
  @Input({ required: true }) habit!: Habit;
  @Output() toggle = new EventEmitter<number>();
  @Output() toggleDate = new EventEmitter<{ id: number; date: string }>();
  @Output() remove = new EventEmitter<number>();

  sparkling = signal(false);
  private sparkleTimer?: ReturnType<typeof setTimeout>;

  ngOnChanges(changes: SimpleChanges) {
    if (changes['habit']) {
      const prev = changes['habit'].previousValue as Habit | undefined;
      const curr = changes['habit'].currentValue as Habit;
      if (prev && !prev.checked_today && curr.checked_today) {
        this.triggerSparkle();
      }
    }
  }

  ngOnDestroy() {
    if (this.sparkleTimer) {
      clearTimeout(this.sparkleTimer);
    }
  }

  private triggerSparkle() {
    if (this.sparkleTimer) {
      clearTimeout(this.sparkleTimer);
    }
    this.sparkling.set(true);
    this.sparkleTimer = setTimeout(() => {
      this.sparkling.set(false);
    }, 850);
  }
}
