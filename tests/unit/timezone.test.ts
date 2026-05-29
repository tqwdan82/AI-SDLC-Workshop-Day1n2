import { dateToIso, formatSingaporeDate, getSingaporeNow, minutesUntilDue, shiftRecurringDate, toDatetimeLocalInput } from '@/lib/timezone';

describe('timezone utilities', () => {
  it('returns a valid Singapore now date object', () => {
    const now = getSingaporeNow();
    expect(now).toBeInstanceOf(Date);
    expect(Number.isNaN(now.getTime())).toBe(false);
  });

  it('formats null dates as No due date', () => {
    expect(formatSingaporeDate(null)).toBe('No due date');
  });

  it('converts valid datetime-local value to ISO and rejects invalid', () => {
    expect(dateToIso('2026-06-01T10:30')).toMatch(/2026-06-01T/);
    expect(dateToIso('not-a-date')).toBeNull();
  });

  it('converts ISO into datetime-local input shape', () => {
    const value = toDatetimeLocalInput('2026-06-01T10:30:00.000Z');
    expect(value).toMatch(/^2026-06-\d{2}T\d{2}:\d{2}$/);
  });

  it('shifts recurring dates correctly', () => {
    expect(shiftRecurringDate('2026-01-01T00:00:00.000Z', 'daily')).toBe('2026-01-02T00:00:00.000Z');
    expect(shiftRecurringDate('2026-01-01T00:00:00.000Z', 'weekly')).toBe('2026-01-08T00:00:00.000Z');
    expect(shiftRecurringDate('2026-01-01T00:00:00.000Z', 'monthly')).toBe('2026-02-01T00:00:00.000Z');
    expect(shiftRecurringDate('2026-01-01T00:00:00.000Z', 'yearly')).toBe('2027-01-01T00:00:00.000Z');
  });

  it('computes minutes until due date using current time', () => {
    const due = new Date(Date.now() + 90 * 60000).toISOString();
    const result = minutesUntilDue(due);
    expect(result).toBeGreaterThanOrEqual(89);
    expect(result).toBeLessThanOrEqual(90);
  });
});
