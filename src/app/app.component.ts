import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CalendarComponent } from './Calendar/Calendar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CalendarComponent, CalendarComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  title = 'Planner';
}
