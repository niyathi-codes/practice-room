import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { Logo } from '@shared/ui/logo/logo';
import { ThemeSwitcher } from '@shared/ui/theme-switcher/theme-switcher';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo, ThemeSwitcher],
  templateUrl: './shell.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shell {
  protected readonly links = [
    { path: '/', label: 'Problems', exact: true },
    { path: '/history', label: 'History', exact: false },
  ];
}
