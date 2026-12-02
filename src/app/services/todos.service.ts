import { afterNextRender, Injectable, signal } from '@angular/core';
import { createId, readStorage, writeStorage } from '../utils/storage.utils';

export interface Todo {
  id: string;
  text: string;
  /** "HH:mm" yoki vaqt qo'yilmagan bo'lsa null */
  time: string | null;
  done: boolean;
}

type TodosByDate = Record<string, Todo[]>;

const STORAGE_KEY = 'horizon.todos';
/** Kun -> shu kuni bajarilgan umumiy to-do (routine) id lari */
const ROUTINE_DONE_KEY = 'horizon.routineDone';

@Injectable({ providedIn: 'root' })
export class TodosService {
  private readonly state = signal<TodosByDate>({});
  private readonly routineState = signal<Record<string, string[]>>({});
  private readonly isLoaded = signal(false);

  readonly loaded = this.isLoaded.asReadonly();

  constructor() {
    afterNextRender(() => {
      this.state.set(readStorage<TodosByDate>(STORAGE_KEY, {}));
      this.routineState.set(readStorage(ROUTINE_DONE_KEY, {}));
      this.isLoaded.set(true);
    });
  }

  /** Vaqti borlar vaqt bo'yicha, keyin vaqtsizlar qo'shilgan tartibda */
  forDate(date: string): Todo[] {
    const todos = this.state()[date] ?? [];
    const timed = todos
      .filter((todo) => todo.time)
      .sort((a, b) => a.time!.localeCompare(b.time!));
    return [...timed, ...todos.filter((todo) => !todo.time)];
  }

  /** Shu kuni bajarilgan umumiy to-do id lari */
  routineDoneIds(date: string): string[] {
    return this.routineState()[date] ?? [];
  }

  toggleRoutine(date: string, routineId: string): void {
    const all = { ...readStorage(ROUTINE_DONE_KEY, this.routineState()) };
    const ids = all[date] ?? [];
    const next = ids.includes(routineId)
      ? ids.filter((id) => id !== routineId)
      : [...ids, routineId];

    if (next.length) {
      all[date] = next;
    } else {
      delete all[date];
    }

    writeStorage(ROUTINE_DONE_KEY, all);
    this.routineState.set(all);
  }

  add(date: string, text: string, time: string | null): void {
    this.save(date, (todos) => [
      ...todos,
      { id: createId(), text, time, done: false },
    ]);
  }

  toggle(date: string, id: string): void {
    this.save(date, (todos) =>
      todos.map((todo) =>
        todo.id === id ? { ...todo, done: !todo.done } : todo,
      ),
    );
  }

  remove(date: string, id: string): void {
    this.save(date, (todos) => todos.filter((todo) => todo.id !== id));
  }

  private save(date: string, change: (todos: Todo[]) => Todo[]): void {
    const all = { ...readStorage(STORAGE_KEY, this.state()) };
    const todos = change(all[date] ?? []);

    if (todos.length) {
      all[date] = todos;
    } else {
      delete all[date];
    }

    writeStorage(STORAGE_KEY, all);
    this.state.set(all);
  }
}
