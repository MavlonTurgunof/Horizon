import { afterNextRender, Injectable, signal } from '@angular/core';
import { readStorage, writeStorage } from '../utils/storage.utils';

/** Har bir kun uchun bitta umumiy matn */
type NotesByDate = Record<string, string>;

/** Eski format: kunga bir nechta alohida yozuv */
type StoredNotes = Record<string, string | { id: string; text: string }[]>;

const STORAGE_KEY = 'horizon.notes';

/** Eski yozuvlar ro'yxatini bitta matnga birlashtiradi */
function normalize(stored: StoredNotes): NotesByDate {
  const result: NotesByDate = {};
  for (const [date, value] of Object.entries(stored)) {
    const text = Array.isArray(value)
      ? value.map((note) => note.text).join('\n\n')
      : value;
    if (text) result[date] = text;
  }
  return result;
}

@Injectable({ providedIn: 'root' })
export class NotesService {
  private readonly state = signal<NotesByDate>({});
  private readonly isLoaded = signal(false);

  readonly loaded = this.isLoaded.asReadonly();

  constructor() {
    afterNextRender(() => {
      this.state.set(normalize(readStorage<StoredNotes>(STORAGE_KEY, {})));
      this.isLoaded.set(true);
    });
  }

  forDate(date: string): string {
    return this.state()[date] ?? '';
  }

  save(date: string, text: string): void {
    const all = normalize(readStorage<StoredNotes>(STORAGE_KEY, this.state()));

    if (text.trim()) {
      all[date] = text;
    } else {
      delete all[date];
    }

    writeStorage(STORAGE_KEY, all);
    this.state.set(all);
  }
}
