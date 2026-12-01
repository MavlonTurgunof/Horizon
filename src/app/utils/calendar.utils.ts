import {
  afterNextRender,
  DestroyRef,
  inject,
  NgZone,
  Signal,
  signal,
} from '@angular/core';

export interface CalendarDay {
  iso: string;
  day: number;
  isWeekend: boolean;
  isToday: boolean;
  isPast: boolean;
}

export interface CalendarMonth {
  title: string;
  cells: (CalendarDay | null)[];
}

export const WEEK_DAYS = ['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha', 'Ya'];

export const MONTH_NAMES = [
  'Yanvar',
  'Fevral',
  'Mart',
  'Aprel',
  'May',
  'Iyun',
  'Iyul',
  'Avgust',
  'Sentabr',
  'Oktabr',
  'Noyabr',
  'Dekabr',
];

const FULL_WEEK_DAYS = [
  'Dushanba',
  'Seshanba',
  'Chorshanba',
  'Payshanba',
  'Juma',
  'Shanba',
  'Yakshanba',
];

function toIso(year: number, month: number, day: number): string {
  const mm = String(month + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export function getTodayIso(): string {
  const now = new Date();
  return toIso(now.getFullYear(), now.getMonth(), now.getDate());
}
export function parseIso(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;

  const [year, month, day] = [+match[1], +match[2] - 1, +match[3]];
  if (year < 1900) return null;

  const date = new Date(year, month, day);
  return toIso(date.getFullYear(), date.getMonth(), date.getDate()) === iso
    ? date
    : null;
}

export function shiftIso(iso: string, days: number): string {
  const date = parseIso(iso) ?? new Date();
  date.setDate(date.getDate() + days);
  return toIso(date.getFullYear(), date.getMonth(), date.getDate());
}
export function formatDate(iso: string): string {
  const date = parseIso(iso);
  if (!date) return iso;

  const month = MONTH_NAMES[date.getMonth()].toLowerCase();
  const weekDay = FULL_WEEK_DAYS[(date.getDay() + 6) % 7];
  return `${date.getDate()}-${month} ${date.getFullYear()}, ${weekDay}`;
}
export function formatMonthRange(
  startYear: number,
  startMonth: number,
  count: number,
): string {
  const title = (date: Date) =>
    `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
  const start = title(new Date(startYear, startMonth, 1));
  const end = title(new Date(startYear, startMonth + count - 1, 1));
  return count > 1 ? `${start} – ${end}` : start;
}
export function injectToday(): Signal<string> {
  const today = signal(getTodayIso());
  const zone = inject(NgZone);
  const destroyRef = inject(DestroyRef);

  afterNextRender(() => {
    today.set(getTodayIso());
    zone.runOutsideAngular(() => {
      const timer = setInterval(() => {
        zone.run(() => today.set(getTodayIso()));
      }, 60_000);
      destroyRef.onDestroy(() => clearInterval(timer));
    });
  });

  return today.asReadonly();
}

function buildMonth(
  year: number,
  month: number,
  todayIso: string,
): CalendarMonth {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;

  const cells: (CalendarDay | null)[] = Array(offset).fill(null);

  for (let day = 1; day <= daysInMonth; day++) {
    const iso = toIso(year, month, day);
    const weekDayIndex = (offset + day - 1) % 7;

    cells.push({
      iso,
      day,
      isWeekend: weekDayIndex >= 5,
      isToday: iso === todayIso,
      isPast: iso < todayIso,
    });
  }
  while (cells.length < 42) {
    cells.push(null);
  }

  return { title: `${MONTH_NAMES[month]} ${year}`, cells };
}

export function buildMonths(
  startYear: number,
  startMonth: number,
  count: number,
  todayIso: string = getTodayIso(),
): CalendarMonth[] {
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(startYear, startMonth + i, 1);
    return buildMonth(date.getFullYear(), date.getMonth(), todayIso);
  });
}
