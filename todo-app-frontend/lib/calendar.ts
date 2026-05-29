export function formatMonthKey(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function parseMonthKey(monthKey: string | null): Date | null {
  if (!monthKey) {
    return null;
  }
  const match = monthKey.match(/^(\d{4})-(\d{2})$/);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  if (!Number.isInteger(year) || !Number.isInteger(monthIndex) || monthIndex < 0 || monthIndex > 11) {
    return null;
  }
  return new Date(Date.UTC(year, monthIndex, 1));
}

export function startOfMonth(year: number, month: number): Date {
  return new Date(Date.UTC(year, month, 1));
}

export function formatMonthLabel(date: Date): string {
  return date.toLocaleDateString('en-SG', {
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Singapore'
  });
}

export function ymd(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildCalendarGrid(baseDate: Date): Date[] {
  const first = startOfMonth(baseDate.getUTCFullYear(), baseDate.getUTCMonth());
  const startOffset = first.getUTCDay();
  const gridStart = new Date(first);
  gridStart.setUTCDate(first.getUTCDate() - startOffset);

  return Array.from({ length: 42 }).map((_, index) => {
    const date = new Date(gridStart);
    date.setUTCDate(gridStart.getUTCDate() + index);
    return date;
  });
}
