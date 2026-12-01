export interface CalendarDay {
  iso: string;
  day: number;
  isWeekend: boolean;
  isToday: boolean;
}

export interface CalendarMonth {
  title: string;
  cells: (CalendarDay | null)[];
}

export const WEEK_DAYS = ['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha', 'Ya'];

const MONTH_NAMES = [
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

function toIso(year: number, month: number, day: number): string {
  const mm = String(month + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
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
): CalendarMonth[] {
  const now = new Date();
  const todayIso = toIso(now.getFullYear(), now.getMonth(), now.getDate());

  return Array.from({ length: count }, (_, i) => {
    const date = new Date(startYear, startMonth + i, 1);
    return buildMonth(date.getFullYear(), date.getMonth(), todayIso);
  });
}
