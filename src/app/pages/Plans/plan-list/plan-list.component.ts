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
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanListComponent {
  private readonly plansService = inject(PlansService);

  readonly loaded = this.plansService.loaded;
  readonly isCreating = signal(false);

  readonly plans = computed(() =>
    this.plansService.plans().map((plan) => ({
      ...plan,
      range: formatMonthRange(plan.startYear, plan.startMonth, plan.months),
    })),
  );

  remove(plan: Plan): void {
    if (confirm(`"${plan.name}" rejasi o'chirilsinmi?`)) {
      this.plansService.remove(plan.id);
    }
  }
}
