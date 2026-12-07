import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { readStorage, writeStorage } from '../../utils/storage.utils';
import {
  LATER_NOTE,
  ROADMAP_STAGES,
  RoadmapStage,
  RULES,
  WEEKLY_ROUTINE,
} from './ml-roadmap.data';

const DONE_KEY = 'horizon.ml-roadmap.done';
const OWNER_KEY = 'horizon.owner';

// Kalitning o'zi emas, faqat SHA-256 xeshi kodda turadi.
// Kalitni almashtirish: yangi so'zning SHA-256 xeshini shu yerga yozing.
const OWNER_KEY_HASH =
  'ecf8edda120b70b189e065132db3688ddaa329b4f60e6905e1f1d115a2ab759d';

type AccessState = 'checking' | 'locked' | 'open';

interface StageView {
  stage: RoadmapStage;
  done: number;
  total: number;
  percent: number;
}

async function sha256(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(text),
  );
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

@Component({
  selector: 'app-ml-roadmap',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './ml-roadmap.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MlRoadmapComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly stages = ROADMAP_STAGES;
  readonly routine = WEEKLY_ROUTINE;
  readonly rules = RULES;
  readonly laterNote = LATER_NOTE;

  readonly access = signal<AccessState>('checking');
  readonly done = signal<ReadonlySet<string>>(new Set());
  readonly hideDone = signal(false);
  readonly openStages = signal<ReadonlySet<string>>(new Set());

  readonly stageViews = computed<StageView[]>(() => {
    const done = this.done();
    return this.stages.map((stage) => {
      const ids = stage.groups.flatMap((g) => g.tasks.map((t) => t.id));
      const count = ids.filter((id) => done.has(id)).length;
      return {
        stage,
        done: count,
        total: ids.length,
        percent: ids.length ? Math.round((count / ids.length) * 100) : 0,
      };
    });
  });

  readonly total = computed(() => {
    const views = this.stageViews();
    const all = views.reduce((sum, v) => sum + v.total, 0);
    const done = views.reduce((sum, v) => sum + v.done, 0);
    return { all, done, percent: all ? Math.round((done / all) * 100) : 0 };
  });

  // Hozirgi bosqich: tugatilmagan birinchi asosiy bosqich (matematika parallel boradi)
  readonly currentStageId = computed(
    () =>
      this.stageViews().find((v) => !v.stage.parallel && v.done < v.total)
        ?.stage.id ?? null,
  );

  constructor() {
    inject(Meta).updateTag({ name: 'robots', content: 'noindex, nofollow' });

    // Faqat brauzerda tekshiriladi: prerender qilingan HTML'da kontent bo'lmaydi
    afterNextRender(() => void this.checkAccess());
  }

  private async checkAccess(): Promise<void> {
    const key = this.route.snapshot.queryParamMap.get('kalit');
    if (key && (await sha256(key)) === OWNER_KEY_HASH) {
      writeStorage(OWNER_KEY, true);
      void this.router.navigate([], { queryParams: {}, replaceUrl: true });
    }

    if (!readStorage(OWNER_KEY, false)) {
      this.access.set('locked');
      return;
    }

    this.done.set(new Set(readStorage<string[]>(DONE_KEY, [])));
    const current = this.currentStageId();
    this.openStages.set(new Set(current ? [current, 'math'] : []));
    this.access.set('open');
  }

  isDone(id: string): boolean {
    return this.done().has(id);
  }

  toggleTask(id: string): void {
    const next = new Set(this.done());
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    this.done.set(next);
    writeStorage(DONE_KEY, [...next]);
  }

  isOpen(id: string): boolean {
    return this.openStages().has(id);
  }

  toggleStage(id: string): void {
    const next = new Set(this.openStages());
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    this.openStages.set(next);
  }

  setAllOpen(open: boolean): void {
    this.openStages.set(new Set(open ? this.stages.map((s) => s.id) : []));
  }

  lockDevice(): void {
    try {
      localStorage.removeItem(OWNER_KEY);
    } catch {
      // e'tiborsiz
    }
    this.access.set('locked');
  }
}
