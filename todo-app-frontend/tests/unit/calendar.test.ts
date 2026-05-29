import {
  buildCalendarGrid,
  formatMonthKey,
  parseMonthKey,
  ymd
} from '@/lib/calendar';

describe('calendar helpers', () => {
  it('formats month key as YYYY-MM', () => {
    expect(formatMonthKey(new Date(Date.UTC(2026, 4, 1)))).toBe('2026-05');
  });

  it('parses valid month key and rejects invalid values', () => {
    const parsed = parseMonthKey('2026-05');
    expect(parsed?.toISOString()).toBe('2026-05-01T00:00:00.000Z');

    expect(parseMonthKey('2026-13')).toBeNull();
    expect(parseMonthKey('bad')).toBeNull();
    expect(parseMonthKey(null)).toBeNull();
  });

  it('builds a 42-day calendar grid starting on Sunday', () => {
    const base = new Date(Date.UTC(2026, 4, 1));
    const grid = buildCalendarGrid(base);

    expect(grid).toHaveLength(42);
    expect(ymd(grid[0])).toBe('2026-04-26');
    expect(ymd(grid[41])).toBe('2026-06-06');
  });

  it('formats UTC date to YYYY-MM-DD', () => {
    expect(ymd(new Date(Date.UTC(2026, 0, 9)))).toBe('2026-01-09');
  });
});
