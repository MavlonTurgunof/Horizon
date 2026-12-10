import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  CategoryId,
  EXPENSE_CATEGORIES,
  EXPENSE_LEVELS,
  Expense,
  ExpenseLevel,
  ExpensesService,
  getCategory,
  monthKey,
} from '../../services/expenses.service';
import {
  formatDate,
  getTodayIso,
  MONTH_NAMES,
} from '../../utils/calendar.utils';

/** Limitning shu foiziga yetganda sariq ogohlantirish chiqadi */
const WARN_RATIO = 0.8;

type LimitState = 'ok' | 'warn' | 'over';

interface CategoryRow {
  id: CategoryId;
  label: string;
  icon: string;
  total: number;
  /** Har bir daraja bo'yicha summa */
  byLevel: Record<ExpenseLevel, number>;
}

interface Comparison {
  /** Foizda; o'tgan oyda harajat bo'lmasa null */
  pct: number | null;
  diff: number;
}

function sumBy(list: Expense[], level?: ExpenseLevel): number {
  return list
    .filter((e) => !level || e.level === level)
    .reduce((s, e) => s + e.amount, 0);
}

function compare(now: number, before: number): Comparison {
  return {
    diff: now - before,
    pct: before > 0 ? Math.round(((now - before) / before) * 100) : null,
  };
}

function limitState(value: number, limit: number | null): LimitState {
  if (!limit) return 'ok';
  if (value > limit) return 'over';
  return value >= limit * WARN_RATIO ? 'warn' : 'ok';
}

/** "1 250 000" ko'rinishida */
export function formatSum(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/** "50 000", "50000 so'm" kabi matndan butun son oladi */
function parseAmount(raw: string): number {
  return Number(raw.replace(/[^\d]/g, '')) || 0;
}

@Component({
  selector: 'app-expenses',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './expenses.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpensesComponent {
  private readonly service = inject(ExpensesService);

  readonly categories = EXPENSE_CATEGORIES;
  readonly levels = EXPENSE_LEVELS;
  readonly formatSum = formatSum;
  readonly formatDate = formatDate;
  readonly getCategory = getCategory;
  readonly levelBar: Record<ExpenseLevel, string> = {
    zarur: 'bg-green-500',
    foydali: 'bg-amber-400',
    behuda: 'bg-red-500',
  };
  readonly levelBadge: Record<ExpenseLevel, string> = {
    zarur:
      'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    foydali:
      'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    behuda: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  };
  readonly levelLabel: Record<ExpenseLevel, string> = {
    zarur: 'Zarur',
    foydali: 'Foydali',
    behuda: 'Behuda',
  };

  readonly year = signal(new Date().getFullYear());
  readonly month = signal(new Date().getMonth());
  readonly monthTitle = computed(
    () => `${MONTH_NAMES[this.month()]} ${this.year()}`,
  );
  readonly isCurrentMonth = computed(
    () =>
      this.year() === new Date().getFullYear() &&
      this.month() === new Date().getMonth(),
  );

  readonly settings = this.service.settings;
  readonly loaded = this.service.loaded;

  // Forma holati
  readonly editingId = signal<string | null>(null);
  readonly formCategory = signal<CategoryId>('oziq');
  readonly formLevel = signal<ExpenseLevel>('zarur');
  readonly formError = signal('');
  readonly showSettings = signal(false);

  readonly key = computed(() => monthKey(this.year(), this.month()));
  readonly prevKey = computed(() => {
    const d = new Date(this.year(), this.month() - 1, 1);
    return monthKey(d.getFullYear(), d.getMonth());
  });

  readonly items = computed(() => this.service.forMonth(this.key()));
  private readonly prevItems = computed(() =>
    this.service.forMonth(this.prevKey()),
  );

  readonly total = computed(() => sumBy(this.items()));
  readonly waste = computed(() => sumBy(this.items(), 'behuda'));
  readonly wastePct = computed(() =>
    this.total() ? Math.round((this.waste() / this.total()) * 100) : 0,
  );
  readonly levelTotals = computed(() =>
    this.levels.map((l) => ({ ...l, total: sumBy(this.items(), l.id) })),
  );

  readonly prevTotal = computed(() => sumBy(this.prevItems()));
  readonly prevWaste = computed(() => sumBy(this.prevItems(), 'behuda'));
  readonly totalCmp = computed(() => compare(this.total(), this.prevTotal()));
  readonly wasteCmp = computed(() => compare(this.waste(), this.prevWaste()));

  readonly budgetState = computed(() =>
    limitState(this.total(), this.settings().budget),
  );
  readonly wasteState = computed(() =>
    limitState(this.waste(), this.settings().wasteLimit),
  );

  /** Kategoriyalar, eng ko'p sarflangani birinchi */
  readonly categoryRows = computed<CategoryRow[]>(() => {
    const rows = new Map<CategoryId, CategoryRow>();
    for (const e of this.items()) {
      const cat = getCategory(e.category);
      const row = rows.get(cat.id) ?? {
        id: cat.id,
        label: cat.label,
        icon: cat.icon,
        total: 0,
        byLevel: { zarur: 0, foydali: 0, behuda: 0 },
      };
      row.total += e.amount;
      row.byLevel[e.level] += e.amount;
      rows.set(cat.id, row);
    }
    return [...rows.values()].sort((a, b) => b.total - a.total);
  });
  readonly maxCategory = computed(() =>
    Math.max(1, ...this.categoryRows().map((r) => r.total)),
  );

  readonly topWaste = computed(() =>
    this.categoryRows()
      .filter((r) => r.byLevel.behuda > 0)
      .sort((a, b) => b.byLevel.behuda - a.byLevel.behuda)
      .slice(0, 3),
  );

  /** O'tgan oydagi takrorlanuvchi to'lovlardan bu oyga hali yozilmaganlari */
  readonly pendingRecurring = computed(() => {
    const current = this.items();
    return this.prevItems().filter(
      (p) =>
        p.recurring &&
        !current.some(
          (c) =>
            c.recurring &&
            c.category === p.category &&
            c.note.trim().toLowerCase() === p.note.trim().toLowerCase(),
        ),
    );
  });
  readonly recurringItems = computed(() =>
    this.items().filter((e) => e.recurring),
  );

  shiftMonth(delta: number): void {
    const d = new Date(this.year(), this.month() + delta, 1);
    this.year.set(d.getFullYear());
    this.month.set(d.getMonth());
    this.cancelEdit();
  }

  goToday(): void {
    this.year.set(new Date().getFullYear());
    this.month.set(new Date().getMonth());
  }

  /** Forma uchun standart sana: joriy oyda bugun, boshqa oyda 1-kun */
  defaultDate(): string {
    return this.isCurrentMonth() ? getTodayIso() : `${this.key()}-01`;
  }

  pickCategory(id: string): void {
    const cat = getCategory(id as CategoryId);
    this.formCategory.set(cat.id);
    this.formLevel.set(cat.defaultLevel);
  }

  submit(
    event: Event,
    form: HTMLFormElement,
    amountRaw: string,
    date: string,
    note: string,
    recurring: boolean,
  ): void {
    event.preventDefault();
    const amount = parseAmount(amountRaw);
    if (amount <= 0) {
      this.formError.set('Summani kiriting');
      return;
    }
    if (!date) {
      this.formError.set('Sanani tanlang');
      return;
    }

    const data = {
      amount,
      date,
      category: this.formCategory(),
      level: this.formLevel(),
      note: note.trim(),
      recurring,
    };
    const id = this.editingId();
    if (id) {
      this.service.update(id, data);
    } else {
      this.service.add(data);
    }

    // Kiritilgan sana boshqa oyga tegishli bo'lsa, o'sha oyni ko'rsatamiz
    if (!date.startsWith(this.key())) {
      const [y, m] = date.split('-').map(Number);
      this.year.set(y);
      this.month.set(m - 1);
    }

    this.formError.set('');
    this.editingId.set(null);
    this.resetFormFields(form);
  }

  startEdit(expense: Expense, form: HTMLFormElement): void {
    this.editingId.set(expense.id);
    this.formCategory.set(expense.category);
    this.formLevel.set(expense.level);
    this.formError.set('');
    const field = (name: string) =>
      form.elements.namedItem(name) as HTMLInputElement;
    field('amount').value = formatSum(expense.amount);
    field('date').value = expense.date;
    field('note').value = expense.note;
    field('recurring').checked = expense.recurring;
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    field('amount').focus();
  }

  cancelEdit(form?: HTMLFormElement): void {
    this.editingId.set(null);
    this.formError.set('');
    if (form) this.resetFormFields(form);
  }

  remove(expense: Expense): void {
    if (this.editingId() === expense.id) this.editingId.set(null);
    this.service.remove(expense.id);
  }

  /** O'tgan oydagi takrorlanuvchi to'lovni bu oyga ko'chiradi */
  addRecurring(expense: Expense): void {
    const day = expense.date.slice(8);
    const lastDay = new Date(this.year(), this.month() + 1, 0).getDate();
    const safeDay = String(Math.min(Number(day), lastDay)).padStart(2, '0');
    this.service.add({
      amount: expense.amount,
      date: `${this.key()}-${safeDay}`,
      category: expense.category,
      level: expense.level,
      note: expense.note,
      recurring: true,
    });
  }

  saveSettings(budgetRaw: string, wasteRaw: string): void {
    this.service.updateSettings({
      budget: parseAmount(budgetRaw) || null,
      wasteLimit: parseAmount(wasteRaw) || null,
    });
    this.showSettings.set(false);
  }

  /** Limitdan foydalanish foizi (progress bar uchun, 100 dan oshmaydi) */
  limitWidth(value: number, limit: number | null): number {
    return limit ? Math.min(100, (value / limit) * 100) : 0;
  }

  percentOf(value: number, limit: number | null): number {
    return limit ? Math.round((value / limit) * 100) : 0;
  }

  /** Kategoriya va daraja saqlanib qoladi: ketma-ket kiritish qulay bo'lsin */
  private resetFormFields(form: HTMLFormElement): void {
    const field = (name: string) =>
      form.elements.namedItem(name) as HTMLInputElement;
    field('amount').value = '';
    field('note').value = '';
    field('recurring').checked = false;
    field('date').value = this.defaultDate();
  }
}
