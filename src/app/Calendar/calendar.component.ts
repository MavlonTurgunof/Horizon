import { ChangeDetectionStrategy, Component } from '@angular/core';
import { WEEK_DAYS, buildMonths } from '../utils/calendar.utils';

@Component({
  selector: 'app-calendar',
  standalone: true,
  templateUrl: './calendar.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarComponent {
  readonly weekDays = WEEK_DAYS;
  /** 2026-yil Dekabrdan (index 11) boshlab 4 oy */
  readonly months = buildMonths(2026, 11, 4);
}
