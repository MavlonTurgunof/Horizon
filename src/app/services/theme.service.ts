import { DOCUMENT } from '@angular/common';
import { afterNextRender, inject, Injectable, signal } from '@angular/core';
import { writeStorage } from '../utils/storage.utils';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'horizon.theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly current = signal<Theme>('light');

  readonly theme = this.current.asReadonly();

  constructor() {
    // Boshlang'ich holatni index.html dagi skript allaqachon o'rnatgan
    afterNextRender(() => {
      this.current.set(
        this.doc.documentElement.classList.contains('dark') ? 'dark' : 'light',
      );
    });
  }

  toggle(): void {
    const next: Theme = this.current() === 'dark' ? 'light' : 'dark';
    this.current.set(next);
    this.doc.documentElement.classList.toggle('dark', next === 'dark');
    writeStorage(STORAGE_KEY, next);
  }
}
