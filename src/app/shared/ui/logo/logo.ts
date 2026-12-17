import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-logo',
  template: `
    <svg viewBox="0 0 32 32" aria-hidden="true" [class]="sizeClass()">
      <rect width="32" height="32" rx="9" class="fill-primary" />
      <path
        d="M12 11l-5 5 5 5M20 11l5 5-5 5"
        fill="none"
        class="stroke-on-primary"
        stroke-width="2.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle cx="26" cy="6" r="3" class="fill-primary-200" />
    </svg>
  `,
  host: { class: 'inline-flex shrink-0' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Logo {
  readonly sizeClass = input('h-8 w-8');
}
