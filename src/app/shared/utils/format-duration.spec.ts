import { formatClock, formatSpoken } from './format-duration';

describe('formatClock', () => {
  it('pads minutes and seconds', () => {
    expect(formatClock(754_000)).toBe('12:34');
    expect(formatClock(5_000)).toBe('00:05');
  });

  it('uses the absolute value for overtime', () => {
    expect(formatClock(-65_000)).toBe('01:05');
  });
});

describe('formatSpoken', () => {
  it('reads naturally', () => {
    expect(formatSpoken(754_000)).toBe('12 min 34 s');
    expect(formatSpoken(600_000)).toBe('10 min');
    expect(formatSpoken(42_000)).toBe('42 s');
  });
});
