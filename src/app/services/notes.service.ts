import { afterNextRender, Injectable, signal } from '@angular/core';
import { createId, readStorage, writeStorage } from '../utils/storage.utils';

export interface Note {
  id: string;
  text: string;
}

type NotesByDate = Record<string, Note[]>;

const STORAGE_KEY = 'horizon.notes';

@Injectable({ providedIn: 'root' })
export class NotesService {
  private readonly state = signal<NotesByDate>({});
  private readonly isLoaded = signal(false);

  readonly loaded = this.isLoaded.asReadonly();

  constructor() {
    afterNextRender(() => {
      this.state.set(readStorage<NotesByDate>(STORAGE_KEY, {}));
      this.isLoaded.set(true);
    });
  }

  forDate(date: string): Note[] {
    return this.state()[date] ?? [];
  }

  add(date: string, text: string): void {
    this.save(date, (notes) => [...notes, { id: createId(), text }]);
  }

  update(date: string, id: string, text: string): void {
    this.save(date, (notes) =>
      notes.map((note) => (note.id === id ? { ...note, text } : note)),
    );
  }

  remove(date: string, id: string): void {
    this.save(date, (notes) => notes.filter((note) => note.id !== id));
  }

  private save(date: string, change: (notes: Note[]) => Note[]): void {
    const all = { ...readStorage(STORAGE_KEY, this.state()) };
    const notes = change(all[date] ?? []);

    if (notes.length) {
      all[date] = notes;
    } else {
      delete all[date];
    }

    writeStorage(STORAGE_KEY, all);
    this.state.set(all);
  }
}
