import { computed, DestroyRef, DOCUMENT, effect, inject, Injectable, signal } from '@angular/core';

export type ThemePreference = 'system' | 'light' | 'dark';
export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'practice-room:theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly darkQuery = this.document.defaultView?.matchMedia(
    '(prefers-color-scheme: dark)',
  );
  private readonly systemIsDark = signal(this.darkQuery?.matches ?? false);

  readonly preference = signal<ThemePreference>(readSaved());
  readonly theme = computed<Theme>(() => {
    const preference = this.preference();
    if (preference !== 'system') return preference;
    return this.systemIsDark() ? 'dark' : 'light';
  });

  constructor() {
    // Follow the OS while the preference is "system"
    const onChange = (event: MediaQueryListEvent) => this.systemIsDark.set(event.matches);
    this.darkQuery?.addEventListener('change', onChange);
    inject(DestroyRef).onDestroy(() => this.darkQuery?.removeEventListener('change', onChange));

    effect(() => {
      this.document.documentElement.dataset['theme'] = this.theme();
    });

    effect(() => {
      const preference = this.preference();
      try {
        localStorage.setItem(STORAGE_KEY, preference);
      } catch {
        // Storage can be blocked; the theme still applies for this visit
      }
    });
  }
}

function readSaved(): ThemePreference {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'light' || saved === 'dark' ? saved : 'system';
  } catch {
    return 'system';
  }
}
