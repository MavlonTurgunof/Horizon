import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Plan, PlansService } from '../../../services/plans.service';
import { formatMonthRange } from '../../../utils/calendar.utils';
import { CreatePlanComponent } from '../../createPlans/create-plan.component';

@Component({
  selector: 'app-plan-list',
  standalone: true,
  imports: [RouterLink, CreatePlanComponent],
  templateUrl: './plan-list.component.html',
  host: { class: 'block', '(document:click)': 'menuId.set(null)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanListComponent {
  private readonly plansService = inject(PlansService);

  readonly loaded = this.plansService.loaded;
  readonly isCreating = signal(false);
  /** ⋮ menyusi ochiq turgan reja */
  readonly menuId = signal<string | null>(null);
  /** Tahrirlanayotgan reja */
  readonly editingId = signal<string | null>(null);
  /** Umumiy to-do paneli ochiq turgan reja */
  readonly routinesId = signal<string | null>(null);

  readonly plans = computed(() =>
    this.plansService.plans().map((plan) => ({
      ...plan,
      range: formatMonthRange(plan.startYear, plan.startMonth, plan.months),
      routines: this.sortRoutines(plan),
    })),
  );

  toggleMenu(event: Event, id: string): void {
    event.stopPropagation();
    this.menuId.set(this.menuId() === id ? null : id);
  }

  startEdit(id: string): void {
    this.menuId.set(null);
    this.routinesId.set(null);
    this.editingId.set(id);
  }

  toggleRoutines(id: string): void {
    this.menuId.set(null);
    this.routinesId.set(this.routinesId() === id ? null : id);
  }

  remove(plan: Plan): void {
    this.menuId.set(null);
    if (confirm(`"${plan.name}" rejasi o'chirilsinmi?`)) {
      this.plansService.remove(plan.id);
    }
  }

  addRoutine(
    event: Event,
    planId: string,
    textInput: HTMLInputElement,
    timeInput: HTMLInputElement,
  ): void {
    event.preventDefault();

    const text = textInput.value.trim();
    if (!text) return;

    this.plansService.addRoutine(planId, text, timeInput.value || null);
    textInput.value = '';
    timeInput.value = '';
    textInput.focus();
  }

  removeRoutine(planId: string, routineId: string): void {
    this.plansService.removeRoutine(planId, routineId);
  }

  /** Vaqti borlar vaqt bo'yicha, keyin vaqtsizlar qo'shilgan tartibda */
  private sortRoutines(plan: Plan) {
    const routines = plan.routines ?? [];
    return [
      ...routines
        .filter((routine) => routine.time)
        .sort((a, b) => a.time!.localeCompare(b.time!)),
      ...routines.filter((routine) => !routine.time),
    ];
  }
}
