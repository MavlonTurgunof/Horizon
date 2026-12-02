import { afterNextRender, Injectable, signal } from '@angular/core';
import { createId, readStorage, writeStorage } from '../utils/storage.utils';

/** Reja muddatidagi har kuni qilinadigan ish */
export interface Routine {
  id: string;
  text: string;
  /** "HH:mm" yoki vaqt qo'yilmagan bo'lsa null */
  time: string | null;
}

export interface Plan {
  id: string;
  name: string;
  startYear: number;
  startMonth: number;
  months: number;
  /** Umumiy to-do: reja muddatidagi har bir kunda default chiqadi */
  routines?: Routine[];
}

export type PlanData = Omit<Plan, 'id' | 'routines'>;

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

function toIso(date: Date): string {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${mm}-${dd}`;
}

/** Reja muddati: birinchi va oxirgi kun (ISO) */
export function planDateRange(plan: Plan): { start: string; end: string } {
  return {
    start: toIso(new Date(plan.startYear, plan.startMonth, 1)),
    end: toIso(new Date(plan.startYear, plan.startMonth + plan.months, 0)),
  };
}

export function planContainsDate(plan: Plan, iso: string): boolean {
  const { start, end } = planDateRange(plan);
  return iso >= start && iso <= end;
}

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

  add(plan: PlanData): void {
    this.save((plans) => [...plans, { ...plan, id: createId() }]);
  }

  update(id: string, data: PlanData): void {
    this.save((plans) =>
      plans.map((plan) => (plan.id === id ? { ...plan, ...data } : plan)),
    );
  }

  remove(id: string): void {
    this.save((plans) => plans.filter((plan) => plan.id !== id));
  }

  addRoutine(planId: string, text: string, time: string | null): void {
    this.save((plans) =>
      plans.map((plan) =>
        plan.id === planId
          ? {
              ...plan,
              routines: [
                ...(plan.routines ?? []),
                { id: createId(), text, time },
              ],
            }
          : plan,
      ),
    );
  }

  removeRoutine(planId: string, routineId: string): void {
    this.save((plans) =>
      plans.map((plan) =>
        plan.id === planId
          ? {
              ...plan,
              routines: (plan.routines ?? []).filter(
                (routine) => routine.id !== routineId,
              ),
            }
          : plan,
      ),
    );
  }

  private save(change: (plans: Plan[]) => Plan[]): void {
    const next = change(readStorage(STORAGE_KEY, this.state()));
    writeStorage(STORAGE_KEY, next);
    this.state.set(next);
  }
}
