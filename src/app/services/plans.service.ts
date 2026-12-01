import { afterNextRender, Injectable, signal } from '@angular/core';
import { createId, readStorage, writeStorage } from '../utils/storage.utils';

export interface Plan {
  id: string;
  name: string;
  startYear: number;
  startMonth: number;
  months: number;
}

const STORAGE_KEY = 'horizon.plans';

const DEFAULT_PLANS: Plan[] = [
  {
    id: 'machine-learning',
    name: 'Machine Learning plans',
    startYear: 2026,
    startMonth: 11,
    months: 4,
  },
];

@Injectable({ providedIn: 'root' })
export class PlansService {
  private readonly state = signal<Plan[]>([]);
  private readonly isLoaded = signal(false);

  readonly plans = this.state.asReadonly();
  readonly loaded = this.isLoaded.asReadonly();

  constructor() {
    afterNextRender(() => {
      this.state.set(readStorage(STORAGE_KEY, DEFAULT_PLANS));
      this.isLoaded.set(true);
    });
  }

  add(plan: Omit<Plan, 'id'>): void {
    this.save((plans) => [...plans, { ...plan, id: createId() }]);
  }

  remove(id: string): void {
    this.save((plans) => plans.filter((plan) => plan.id !== id));
  }

  private save(change: (plans: Plan[]) => Plan[]): void {
    const next = change(readStorage(STORAGE_KEY, this.state()));
    writeStorage(STORAGE_KEY, next);
    this.state.set(next);
  }
}
