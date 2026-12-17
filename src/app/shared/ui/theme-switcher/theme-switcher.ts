import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { ThemePreference, ThemeService } from '@core/theme/theme-service';

const ICONS = {
  light:
    'M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3 4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  dark: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z',
  system: 'M4 5h16v11H4zM9 20h6M12 16v4',
};

/**
 * An icon button that opens a small native popover with the three choices.
 * It stays open while you choose (arrow keys change the radio straight away);
 * Esc or clicking outside closes it and focus returns to the button.
 */
@Component({
  selector: 'app-theme-switcher',
  templateUrl: './theme-switcher.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeSwitcher {
  protected readonly themes = inject(ThemeService);
  protected readonly options: { value: ThemePreference; label: string; icon: string }[] = [
    { value: 'light', label: 'Light', icon: ICONS.light },
    { value: 'dark', label: 'Dark', icon: ICONS.dark },
    { value: 'system', label: 'System', icon: ICONS.system },
  ];
  protected readonly current = computed(
    () => this.options.find((o) => o.value === this.themes.preference()) ?? this.options[2],
  );
}
