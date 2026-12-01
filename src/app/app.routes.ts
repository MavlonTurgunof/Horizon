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
  { path: 'about', component: AboutComponent, title: 'About | Horizon' },
  { path: '**', redirectTo: 'rejalar' },
];
