import { ChangeDetectionStrategy, Component, effect, input, signal } from '@angular/core';

interface Piece {
  id: number;
  left: number;
  dx: number;
  spin: number;
  delay: number;
  color: string;
  round: boolean;
}

const COLORS = ['primary', 'accent', 'mint', 'lavender', 'sky', 'peach', 'butter'];
const COUNT = 40;
const DURATION_MS = 2200;

/** A short burst of candy confetti. Skipped entirely when reduced motion is on. */
@Component({
  selector: 'app-confetti',
  template: `
    @for (piece of pieces(); track piece.id) {
      <span
        class="absolute top-0 h-3 w-2 animate-confetti"
        [class.rounded-full]="piece.round"
        [style.left.%]="piece.left"
        [style.background]="'var(--color-' + piece.color + ')'"
        [style.animation-delay.ms]="piece.delay"
        [style.--dx.px]="piece.dx"
        [style.--spin.deg]="piece.spin"
      ></span>
    }
  `,
  host: {
    class: 'pointer-events-none fixed inset-x-0 top-0 z-50 h-0 overflow-visible',
    'aria-hidden': 'true',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Confetti {
  /** Change this number to fire a new burst */
  readonly burst = input(0);
  protected readonly pieces = signal<Piece[]>([]);

  constructor() {
    effect((onCleanup) => {
      if (!this.burst() || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      this.pieces.set(
        Array.from({ length: COUNT }, (_, id) => ({
          id,
          left: 30 + Math.random() * 40,
          dx: (Math.random() - 0.5) * 600,
          spin: (Math.random() - 0.5) * 1080,
          delay: Math.random() * 250,
          color: COLORS[id % COLORS.length],
          round: id % 3 === 0,
        })),
      );
      const timer = setTimeout(() => this.pieces.set([]), DURATION_MS);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
