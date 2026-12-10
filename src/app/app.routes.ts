import { Routes } from '@angular/router';
import { AboutComponent } from './pages/about/about.component';
import { NotesComponent } from './pages/notes/notes.component';
import { CalendarComponent } from './pages/Plans/calendar/calendar.component';
import { PlanListComponent } from './pages/Plans/plan-list/plan-list.component';

export const routes: Routes = [
  { path: '', redirectTo: 'rejalar', pathMatch: 'full' },
  { path: 'rejalar', component: PlanListComponent, title: 'Rejalar | Horizon' },
  {
    path: 'rejalar/kalendar',
    component: CalendarComponent,
    title: 'Kalendar | Horizon',
  },
  { path: 'notes', component: NotesComponent, title: 'Notes | Horizon' },
  {
    path: 'gym',
    loadComponent: () =>
      import('./pages/gym/gym.component').then((m) => m.GymComponent),
    title: 'Gym | Horizon',
  },
  {
    path: 'harajatlar',
    loadComponent: () =>
      import('./pages/expenses/expenses.component').then(
        (m) => m.ExpensesComponent,
      ),
    title: 'Harajatlar | Horizon',
  },
  { path: 'about', component: AboutComponent, title: 'About | Horizon' },
  {
    path: 'ml-yol',
    loadComponent: () =>
      import('./pages/ml-roadmap/ml-roadmap.component').then(
        (m) => m.MlRoadmapComponent,
      ),
    title: 'Horizon',
  },
  { path: '**', redirectTo: 'rejalar' },
];
