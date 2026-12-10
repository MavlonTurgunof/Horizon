import { afterNextRender, Injectable, signal } from '@angular/core';
import { createId, readStorage, writeStorage } from '../utils/storage.utils';

/** Harajat qanchalik kerakli bo'lgani */
export type ExpenseLevel = 'zarur' | 'foydali' | 'behuda';

export type CategoryId =
  | 'oziq'
  | 'transport'
  | 'uy'
  | 'aloqa'
  | 'oqish'
  | 'sport'
  | 'soglik'
  | 'kiyim'
  | 'obuna'
  | 'kafe'
  | 'kongilochar'
  | 'boshqa';

export interface ExpenseCategory {
  id: CategoryId;
  label: string;
  icon: string;
  /** Yangi yozuvda avtomatik tanlanadigan daraja (har bir yozuvda o'zgartirsa bo'ladi) */
  defaultLevel: ExpenseLevel;
}

export interface Expense {
  id: string;
  /** So'mda, butun son */
  amount: number;
  /** "YYYY-MM-DD" */
  date: string;
  category: CategoryId;
  level: ExpenseLevel;
  note: string;
  /** Har oy takrorlanadigan to'lov (obuna, ijara, internet) */
  recurring: boolean;
}

export type ExpenseData = Omit<Expense, 'id'>;

export interface ExpenseSettings {
  /** Oylik umumiy byudjet, so'mda */
  budget: number | null;
  /** Oyiga "behuda" uchun ruxsat etilgan summa */
  wasteLimit: number | null;
}

export const EXPENSE_LEVELS: {
  id: ExpenseLevel;
  label: string;
  dot: string;
}[] = [
  { id: 'zarur', label: 'Zarur', dot: '🟢' },
  { id: 'foydali', label: 'Foydali', dot: '🟡' },
  { id: 'behuda', label: 'Behuda', dot: '🔴' },
];

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  { id: 'oziq', label: 'Oziq-ovqat', icon: '🛒', defaultLevel: 'zarur' },
  { id: 'transport', label: 'Transport', icon: '🚌', defaultLevel: 'zarur' },
  { id: 'uy', label: 'Uy / kommunal', icon: '🏠', defaultLevel: 'zarur' },
  { id: 'aloqa', label: 'Internet / aloqa', icon: '📱', defaultLevel: 'zarur' },
  { id: 'oqish', label: "O'qish", icon: '📚', defaultLevel: 'foydali' },
  { id: 'sport', label: 'Sport', icon: '🏋️', defaultLevel: 'foydali' },
  { id: 'soglik', label: "Sog'liq", icon: '💊', defaultLevel: 'zarur' },
  { id: 'kiyim', label: 'Kiyim', icon: '👕', defaultLevel: 'foydali' },
  { id: 'obuna', label: 'Obunalar', icon: '🔁', defaultLevel: 'foydali' },
  { id: 'kafe', label: 'Kafe / fast food', icon: '🍔', defaultLevel: 'behuda' },
  {
    id: 'kongilochar',
    label: "Ko'ngilochar",
    icon: '🎮',
    defaultLevel: 'behuda',
  },
  { id: 'boshqa', label: 'Boshqa', icon: '📦', defaultLevel: 'foydali' },
];

export function getCategory(id: CategoryId): ExpenseCategory {
  return (
    EXPENSE_CATEGORIES.find((c) => c.id === id) ??
    EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1]
  );
}

/** "YYYY-MM" — oy kaliti */
export function monthKey(year: number, month: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}`;
}

const EXPENSES_KEY = 'horizon.expenses';
const SETTINGS_KEY = 'horizon.expenses.settings';
const DEFAULT_SETTINGS: ExpenseSettings = { budget: null, wasteLimit: null };

/**
 * Harajatlar hozircha localStorage'da saqlanadi.
 * Keyin FastAPI backend'ga o'tganda faqat shu servis ichini almashtirish kifoya:
 * komponent faqat expenses/settings signallari va add/update/remove'dan foydalanadi.
 */
@Injectable({ providedIn: 'root' })
export class ExpensesService {
  private readonly state = signal<Expense[]>([]);
  private readonly settingsState = signal<ExpenseSettings>(DEFAULT_SETTINGS);
  private readonly isLoaded = signal(false);

  readonly expenses = this.state.asReadonly();
  readonly settings = this.settingsState.asReadonly();
  readonly loaded = this.isLoaded.asReadonly();

  constructor() {
    afterNextRender(() => {
      this.state.set(readStorage<Expense[]>(EXPENSES_KEY, []));
      this.settingsState.set({
        ...DEFAULT_SETTINGS,
        ...readStorage<Partial<ExpenseSettings>>(SETTINGS_KEY, {}),
      });
      this.isLoaded.set(true);
    });
  }

  /** Berilgan oyning harajatlari, eng yangisi birinchi */
  forMonth(key: string): Expense[] {
    return this.state()
      .filter((e) => e.date.startsWith(key))
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  add(data: ExpenseData): void {
    this.save((list) => [...list, { ...data, id: createId() }]);
  }

  update(id: string, data: ExpenseData): void {
    this.save((list) => list.map((e) => (e.id === id ? { ...data, id } : e)));
  }

  remove(id: string): void {
    this.save((list) => list.filter((e) => e.id !== id));
  }

  updateSettings(patch: Partial<ExpenseSettings>): void {
    const next = { ...this.settingsState(), ...patch };
    this.settingsState.set(next);
    writeStorage(SETTINGS_KEY, next);
  }

  private save(change: (list: Expense[]) => Expense[]): void {
    const next = change(readStorage<Expense[]>(EXPENSES_KEY, this.state()));
    writeStorage(EXPENSES_KEY, next);
    this.state.set(next);
  }
}
