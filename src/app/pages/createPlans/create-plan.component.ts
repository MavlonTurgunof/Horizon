import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { Plan, PlansService } from '../../services/plans.service';
import { MONTH_NAMES } from '../../utils/calendar.utils';

const MAX_MONTHS = 24;

@Component({
  selector: 'app-create-plan',
  standalone: true,
  templateUrl: './create-plan.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreatePlanComponent {
  private readonly plansService = inject(PlansService);

  /** Berilsa — tahrirlash rejimi, berilmasa — yangi reja */
  readonly plan = input<Plan | null>(null);
  readonly closed = output<void>();
  readonly error = signal('');

  readonly monthNames = MONTH_NAMES;
  readonly maxMonths = MAX_MONTHS;
  readonly currentMonth = new Date().getMonth();
  readonly currentYear = new Date().getFullYear();

  submit(
    event: Event,
    name: string,
    month: string,
    year: string,
    duration: string,
  ): void {
    event.preventDefault();

    const trimmed = name.trim();
    const startYear = Number(year);
    const months = Number(duration);

    if (!trimmed) {
      this.error.set('Reja nomini yozing.');
      return;
    }
    if (!Number.isInteger(startYear) || startYear < 2000 || startYear > 2100) {
      this.error.set("Yil 2000 va 2100 orasida bo'lishi kerak.");
      return;
    }
    if (!Number.isInteger(months) || months < 1 || months > MAX_MONTHS) {
      this.error.set(`Davomiylik 1 dan ${MAX_MONTHS} oygacha bo'lishi kerak.`);
      return;
    }

    const data = {
      name: trimmed,
      startYear,
      startMonth: Number(month),
      months,
    };
    const existing = this.plan();
    if (existing) {
      this.plansService.update(existing.id, data);
    } else {
      this.plansService.add(data);
    }
    this.closed.emit();
  }
}
