import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './about.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutComponent {
  readonly features = [
    {
      path: '/rejalar',
      title: 'Rejalar',
      text: "Istalgan oydan boshlanadigan, 1 oydan 24 oygacha davom etadigan rejalar yarating. Har bir rejaning o'z kalendari bor.",
    },
    {
      path: '/notes',
      title: 'Notes',
      text: "Har bir kun uchun yozuvlar qo'shing. Sahifa bugungi kunni ko'rsatadi, kalendardagi kunni bossangiz o'sha kun ochiladi.",
    },
  ];

  readonly technologies = ['Angular 18', 'Tailwind CSS'];
}
