import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { NotesService } from '../../services/notes.service';
import { PlansService, planContainsDate } from '../../services/plans.service';
import { Todo, TodosService } from '../../services/todos.service';
import {
  formatDate,
  injectToday,
  parseIso,
  shiftIso,
} from '../../utils/calendar.utils';

type Tab = 'notes' | 'todo';

@Component({
  selector: 'app-notes',
  standalone: true,
  templateUrl: './notes.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotesComponent {
  private readonly notesService = inject(NotesService);
  private readonly todosService = inject(TodosService);
  private readonly plansService = inject(PlansService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.queryParamMap, {
    requireSync: true,
  });
  private readonly today = injectToday();

  readonly tab = signal<Tab>('notes');

  /** URL da sana bo'lmasa (yoki noto'g'ri bo'lsa) — bugun */
  readonly date = computed(() => {
    const date = this.params().get('date');
    return date && parseIso(date) ? date : this.today();
  });
  readonly isToday = computed(() => this.date() === this.today());
  readonly dateTitle = computed(() => formatDate(this.date()));
  readonly loaded = this.notesService.loaded;
  readonly todosLoaded = this.todosService.loaded;

  // ---- Notes ----
  readonly savedText = computed(() => this.notesService.forDate(this.date()));
  /** null — foydalanuvchi hali hech narsa o'zgartirmagan */
  private readonly draft = signal<string | null>(null);
  readonly isDirty = computed(
    () => this.draft() !== null && this.draft() !== this.savedText(),
  );

  // ---- To-do ----
  readonly todos = computed(() => this.todosService.forDate(this.date()));

  /** Shu kun tushadigan rejalarning umumiy to-do lari (default, tepada) */
  readonly routines = computed(() => {
    const date = this.date();
    const plans = this.plansService
      .plans()
      .filter((plan) => planContainsDate(plan, date) && plan.routines?.length);
    const doneIds = this.todosService.routineDoneIds(date);

    return plans.flatMap((plan) => {
      const routines = plan.routines ?? [];
      const sorted = [
        ...routines
          .filter((routine) => routine.time)
          .sort((a, b) => a.time!.localeCompare(b.time!)),
        ...routines.filter((routine) => !routine.time),
      ];
      return sorted.map((routine) => ({
        ...routine,
        planName: plan.name,
        done: doneIds.includes(routine.id),
      }));
    });
  });
  /** Reja nomini faqat bir nechta reja bo'lsa ko'rsatamiz */
  readonly showPlanNames = computed(
    () => new Set(this.routines().map((routine) => routine.planName)).size > 1,
  );
  readonly totalCount = computed(
    () => this.routines().length + this.todos().length,
  );
  readonly doneCount = computed(
    () =>
      this.routines().filter((routine) => routine.done).length +
      this.todos().filter((todo) => todo.done).length,
  );

  constructor() {
    // Kun almashganda saqlanmagan qoralama tashlanadi
    effect(
      () => {
        this.date();
        untracked(() => this.draft.set(null));
      },
      { allowSignalWrites: true },
    );
  }

  selectDate(date: string): void {
    // Sana qo'lda yozilayotganda oraliq qiymatlarni e'tiborsiz qoldiramiz
    if (!parseIso(date)) return;

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: date === this.today() ? {} : { date },
    });
  }

  shiftDay(days: number): void {
    this.selectDate(shiftIso(this.date(), days));
  }

  goToToday(): void {
    this.selectDate(this.today());
  }

  // ---- Notes ----
  onNoteInput(value: string): void {
    this.draft.set(value);
  }

  saveNote(event?: Event): void {
    event?.preventDefault();

    const text = this.draft();
    if (text === null || !this.loaded()) return;

    this.notesService.save(this.date(), text);
    this.draft.set(null);
  }

  // ---- To-do ----
  addTodo(
    event: Event,
    textInput: HTMLInputElement,
    timeInput: HTMLInputElement,
  ): void {
    event.preventDefault();

    const text = textInput.value.trim();
    if (!text || !this.todosService.loaded()) return;

    this.todosService.add(this.date(), text, timeInput.value || null);
    textInput.value = '';
    timeInput.value = '';
    textInput.focus();
  }

  toggleTodo(todo: Todo): void {
    this.todosService.toggle(this.date(), todo.id);
  }

  toggleRoutine(id: string): void {
    this.todosService.toggleRoutine(this.date(), id);
  }

  removeTodo(todo: Todo): void {
    this.todosService.remove(this.date(), todo.id);
  }
}
