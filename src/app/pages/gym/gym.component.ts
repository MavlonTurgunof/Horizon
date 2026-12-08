import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { readStorage, writeStorage } from '../../utils/storage.utils';
import { GYM_GOAL, GYM_PHASES, GYM_RULES, GymDay } from './gym.data';

const DONE_KEY = 'horizon.gym.done';
const COUNT_KEY = 'horizon.gym.count';
const SPLIT_START = new Date(2026, 11, 28);

@Component({
  selector: 'app-gym',
  standalone: true,
  templateUrl: './gym.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GymComponent {
  readonly phases = GYM_PHASES;
  readonly goal = GYM_GOAL;
  readonly rules = GYM_RULES;

  readonly phaseId = signal(new Date() >= SPLIT_START ? 'split' : 'full');
  readonly done = signal<ReadonlySet<string>>(new Set());
  readonly counts = signal<Record<string, number>>({});

  readonly phase = computed(
    () => this.phases.find((p) => p.id === this.phaseId()) ?? this.phases[0],
  );

  constructor() {
    afterNextRender(() => {
      this.done.set(new Set(readStorage<string[]>(DONE_KEY, [])));
      this.counts.set(readStorage<Record<string, number>>(COUNT_KEY, {}));
    });
  }

  isDone(id: string): boolean {
    return this.done().has(id);
  }

  doneCount(day: GymDay): number {
    const done = this.done();
    return day.exercises.filter((e) => done.has(e.id)).length;
  }

  isDayDone(day: GymDay): boolean {
    return this.doneCount(day) === day.exercises.length;
  }

  timesDone(day: GymDay): number {
    return this.counts()[day.id] ?? 0;
  }

  toggle(id: string): void {
    const next = new Set(this.done());
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    this.saveDone(next);
  }
  finishDay(day: GymDay): void {
    const counts = { ...this.counts(), [day.id]: this.timesDone(day) + 1 };
    this.counts.set(counts);
    writeStorage(COUNT_KEY, counts);
    this.clearDay(day);
  }

  clearDay(day: GymDay): void {
    const next = new Set(this.done());
    day.exercises.forEach((e) => next.delete(e.id));
    this.saveDone(next);
  }

  private saveDone(next: Set<string>): void {
    this.done.set(next);
    writeStorage(DONE_KEY, [...next]);
  }
}
