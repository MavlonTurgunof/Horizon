import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  readonly theme = inject(ThemeService);

  readonly links = [
    { path: '/rejalar', label: 'Rejalar' },
    { path: '/notes', label: 'Notes' },
    { path: '/gym', label: 'Gym' },
    { path: '/harajatlar', label: 'Harajatlar' },
    { path: '/about', label: 'About' },
  ];
}
