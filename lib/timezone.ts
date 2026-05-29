const SINGAPORE_TIMEZONE = 'Asia/Singapore';

export function getSingaporeNow(): Date {
  const now = new Date();
  const singaporeText = now.toLocaleString('en-US', { timeZone: SINGAPORE_TIMEZONE });
  return new Date(singaporeText);
}

export function formatSingaporeDate(isoDate: string | null): string {
  if (!isoDate) {
    return 'No due date';
  }

  const date = new Date(isoDate);
  return date.toLocaleString('en-SG', {
    timeZone: SINGAPORE_TIMEZONE,
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function toDatetimeLocalInput(isoDate: string | null): string {
  if (!isoDate) {
    return '';
  }

  const date = new Date(isoDate);
  const pad = (v: number) => String(v).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function dateToIso(value: string): string | null {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date.toISOString();
}

export function minutesUntilDue(dueDate: string): number {
  const due = new Date(dueDate);
  const now = getSingaporeNow();
  return Math.floor((due.getTime() - now.getTime()) / 60000);
}

export function shiftRecurringDate(isoDate: string, pattern: 'daily' | 'weekly' | 'monthly' | 'yearly'): string {
  const date = new Date(isoDate);
  if (pattern === 'daily') {
    date.setUTCDate(date.getUTCDate() + 1);
  }
  if (pattern === 'weekly') {
    date.setUTCDate(date.getUTCDate() + 7);
  }
  if (pattern === 'monthly') {
    date.setUTCMonth(date.getUTCMonth() + 1);
  }
  if (pattern === 'yearly') {
    date.setUTCFullYear(date.getUTCFullYear() + 1);
  }
  return date.toISOString();
}
