import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { formatClock } from '@shared/utils/format-duration';

const RADIUS = 26;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** A ring that fills as time passes. Over time it turns lilac and counts up, calmly. */
@Component({
  selector: 'app-timer-ring',
  template: `
    <div
      role="timer"
      class="relative grid h-16 w-16 place-items-center"
      [attr.aria-label]="spokenLabel()"
    >
      <svg viewBox="0 0 64 64" class="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle
          cx="32"
          cy="32"
          [attr.r]="radius"
          fill="none"
          stroke-width="6"
          class="stroke-primary-100"
        />
        <circle
          cx="32"
          cy="32"
          [attr.r]="radius"
          fill="none"
          stroke-width="6"
          stroke-linecap="round"
          class="transition-[stroke-dashoffset] duration-1000 ease-linear"
          [class]="overtime() ? 'stroke-lavender-ink' : 'stroke-accent'"
          [attr.stroke-dasharray]="circumference"
          [attr.stroke-dashoffset]="offset()"
        />
      </svg>
      <span
        aria-hidden="true"
        class="font-mono text-sm font-medium tabular-nums"
        [class]="overtime() ? 'text-lavender-ink' : 'text-ink'"
        >{{ overtime() ? '+' : '' }}{{ clock() }}</span
      >
    </div>
  `,
  host: { class: 'inline-flex' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimerRing {
  readonly elapsedMs = input.required<number>();
  readonly limitMs = input.required<number>();

  protected readonly radius = RADIUS;
  protected readonly circumference = CIRCUMFERENCE;

  protected readonly remaining = computed(() => this.limitMs() - this.elapsedMs());
  protected readonly overtime = computed(() => this.remaining() < 0);
  protected readonly clock = computed(() => formatClock(this.remaining()));
  protected readonly offset = computed(() => {
    const progress = this.limitMs() ? Math.min(this.elapsedMs() / this.limitMs(), 1) : 0;
    return CIRCUMFERENCE * (1 - progress);
  });

  // Whole minutes only, so screen readers aren't fed a new number every second
  protected readonly spokenLabel = computed(() => {
    const minutes = Math.ceil(Math.abs(this.remaining()) / 60_000);
    return this.overtime() ? `Over time by about ${minutes} min` : `About ${minutes} min left`;
  });
}
