import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Habit } from '../../models/habit.model';
import { WeekStrip } from '../week-strip/week-strip';

@Component({
  selector: 'app-habit-card',
  imports: [WeekStrip],
  templateUrl: './habit-card.html',
  styleUrl: './habit-card.css',
})
export class HabitCard {
  @Input({ required: true }) habit!: Habit;
  @Output() toggle = new EventEmitter<number>();
  @Output() toggleDate = new EventEmitter<{ id: number; date: string }>();
  @Output() remove = new EventEmitter<number>();
}
