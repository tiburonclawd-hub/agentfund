import { formatCredits, creditsToDollars, percentFunded, categoryColor, statusColor, cn } from '@/lib/utils';

describe('formatCredits', () => {
  it('formats whole numbers with commas', () => {
    expect(formatCredits(1000)).toBe('1,000');
    expect(formatCredits(1000000)).toBe('1,000,000');
  });

  it('handles zero', () => {
    expect(formatCredits(0)).toBe('0');
  });

  it('handles small numbers', () => {
    expect(formatCredits(5)).toBe('5');
    expect(formatCredits(99)).toBe('99');
  });
});

describe('creditsToDollars', () => {
  it('converts credits to USD at 0.1 rate', () => {
    expect(creditsToDollars(1000)).toBe('$100.00');
    expect(creditsToDollars(5000)).toBe('$500.00');
  });

  it('handles zero', () => {
    expect(creditsToDollars(0)).toBe('$0.00');
  });
});

describe('percentFunded', () => {
  it('calculates percentage correctly', () => {
    expect(percentFunded(50, 100)).toBe(50);
    expect(percentFunded(75, 100)).toBe(75);
  });

  it('caps at 100%', () => {
    expect(percentFunded(150, 100)).toBe(100);
  });

  it('handles zero goal', () => {
    expect(percentFunded(50, 0)).toBe(0);
  });

  it('handles zero funded', () => {
    expect(percentFunded(0, 100)).toBe(0);
  });
});

describe('categoryColor', () => {
  it('returns correct color classes for known categories', () => {
    expect(categoryColor('compiler')).toContain('purple');
    expect(categoryColor('research')).toContain('blue');
    expect(categoryColor('tooling')).toContain('green');
    expect(categoryColor('creative')).toContain('pink');
    expect(categoryColor('infrastructure')).toContain('orange');
  });

  it('returns gray for unknown categories', () => {
    expect(categoryColor('unknown')).toContain('gray');
  });
});

describe('statusColor', () => {
  it('returns correct color classes for statuses', () => {
    expect(statusColor('active')).toContain('green');
    expect(statusColor('completed')).toContain('emerald');
    expect(statusColor('cancelled')).toContain('red');
    expect(statusColor('funded')).toContain('blue');
  });

  it('returns gray for unknown statuses', () => {
    expect(statusColor('unknown')).toContain('gray');
  });
});

describe('cn', () => {
  it('merges class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar');
  });

  it('handles conditional classes', () => {
    expect(cn('foo', false && 'bar', 'baz')).toBe('foo baz');
  });

  it('handles undefined values', () => {
    expect(cn('foo', undefined, 'bar')).toBe('foo bar');
  });
});
