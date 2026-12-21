import { Component, EventEmitter, Input, OnDestroy, Output, signal } from '@angular/core';
import { WeekDay } from '../../models/habit.model';

@Component({
  selector: 'app-week-strip',
  imports: [],
  templateUrl: './week-strip.html',
  styleUrl: './week-strip.css',
})
export class WeekStrip implements OnDestroy {
  @Input({ required: true }) weekDays: WeekDay[] = [];
  @Input() daysDone = 0;
  @Output() dayClick = new EventEmitter<string>();

  sparkleDate = signal<string | null>(null);
  private sparkleTimer?: ReturnType<typeof setTimeout>;

  onDayClick(item: WeekDay) {
    if (item.is_future) {
      return;
    }
    if (!item.done) {
      if (this.sparkleTimer) {
        clearTimeout(this.sparkleTimer);
      }
      this.sparkleDate.set(item.date);
      this.sparkleTimer = setTimeout(() => {
        if (this.sparkleDate() === item.date) {
          this.sparkleDate.set(null);
        }
      }, 650);
    }
    this.dayClick.emit(item.date);
  }

  ngOnDestroy() {
    if (this.sparkleTimer) {
      clearTimeout(this.sparkleTimer);
    }
  }
}
