import { Component, EventEmitter, Input, Output } from '@angular/core';
import { WeekDay } from '../../models/habit.model';

@Component({
  selector: 'app-week-strip',
  imports: [],
  templateUrl: './week-strip.html',
  styleUrl: './week-strip.css',
})
export class WeekStrip {
  @Input({ required: true }) weekDays: WeekDay[] = [];
  @Input() daysDone = 0;
  @Output() dayClick = new EventEmitter<string>();
}
