import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Habit } from '../../models/habit.model';

@Component({
  selector: 'app-habit-card',
  imports: [],
  templateUrl: './habit-card.html',
  styleUrl: './habit-card.css',
})
export class HabitCard {
  @Input({ required: true }) habit!: Habit;
  @Output() toggle = new EventEmitter<number>();
  @Output() remove = new EventEmitter<number>();
}
