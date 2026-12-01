import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PlansService } from '../../../services/plans.service';
import {
  WEEK_DAYS,
  buildMonths,
  injectToday,
} from '../../../utils/calendar.utils';

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './calendar.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarComponent {
  private readonly plansService = inject(PlansService);
  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap, {
    requireSync: true,
  });
  private readonly today = injectToday();

  readonly weekDays = WEEK_DAYS;
  readonly loaded = this.plansService.loaded;

  readonly plan = computed(() => {
    const id = this.params().get('id');
    return this.plansService.plans().find((plan) => plan.id === id);
  });

  readonly months = computed(() => {
    const plan = this.plan();
    return plan
      ? buildMonths(plan.startYear, plan.startMonth, plan.months, this.today())
      : [];
  });
}
