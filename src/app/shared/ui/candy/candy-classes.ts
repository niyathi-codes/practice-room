import { Candy } from '@features/problems/models/problem';

// Written out in full so Tailwind can see every class
export const CANDY_CLASSES: Record<Candy, { tint: string; ink: string; sticker: string }> = {
  mint: {
    tint: 'bg-mint',
    ink: 'text-mint-ink',
    sticker: 'hover:shadow-[0_8px_0_0_var(--color-mint)]',
  },
  lavender: {
    tint: 'bg-lavender',
    ink: 'text-lavender-ink',
    sticker: 'hover:shadow-[0_8px_0_0_var(--color-lavender)]',
  },
  sky: {
    tint: 'bg-sky',
    ink: 'text-sky-ink',
    sticker: 'hover:shadow-[0_8px_0_0_var(--color-sky)]',
  },
  peach: {
    tint: 'bg-peach',
    ink: 'text-peach-ink',
    sticker: 'hover:shadow-[0_8px_0_0_var(--color-peach)]',
  },
  butter: {
    tint: 'bg-butter',
    ink: 'text-butter-ink',
    sticker: 'hover:shadow-[0_8px_0_0_var(--color-butter)]',
  },
};
