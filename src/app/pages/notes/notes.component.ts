import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Note, NotesService } from '../../services/notes.service';
import {
  formatDate,
  injectToday,
  parseIso,
  shiftIso,
} from '../../utils/calendar.utils';

@Component({
  selector: 'app-notes',
  standalone: true,
  templateUrl: './notes.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotesComponent {
  private readonly notesService = inject(NotesService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.queryParamMap, {
    requireSync: true,
  });
  private readonly today = injectToday();

  /** URL da sana bo'lmasa (yoki noto'g'ri bo'lsa) — bugun */
  readonly date = computed(() => {
    const date = this.params().get('date');
    return date && parseIso(date) ? date : this.today();
  });
  readonly isToday = computed(() => this.date() === this.today());
  readonly dateTitle = computed(() => formatDate(this.date()));
  readonly notes = computed(() => this.notesService.forDate(this.date()));
  readonly loaded = this.notesService.loaded;
  readonly editingId = signal<string | null>(null);

  selectDate(date: string): void {
    // Sana qo'lda yozilayotganda oraliq qiymatlarni e'tiborsiz qoldiramiz
    if (!parseIso(date)) return;

    this.editingId.set(null);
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

  add(event: Event, input: HTMLTextAreaElement): void {
    event.preventDefault();

    const text = input.value.trim();
    if (!text || !this.loaded()) return;

    this.notesService.add(this.date(), text);
    input.value = '';
  }

  saveEdit(note: Note, value: string): void {
    const text = value.trim();
    if (!text) return;

    this.notesService.update(this.date(), note.id, text);
    this.editingId.set(null);
  }

  remove(note: Note): void {
    if (confirm("Bu yozuv o'chirilsinmi?")) {
      this.notesService.remove(this.date(), note.id);
    }
  }
}
