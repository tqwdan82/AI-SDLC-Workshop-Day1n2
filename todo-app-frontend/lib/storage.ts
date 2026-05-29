import { Session } from '@/lib/types';

const SESSION_KEY = 'qw_session_data';

function safeParse<T>(value: string | null, fallback: T): T {
  if (!value) {
    return fallback;
  }
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function readSession(): Session | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return safeParse<Session | null>(window.localStorage.getItem(SESSION_KEY), null);
}

export function writeSession(session: Session | null): void {
  if (session) {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } else {
    window.localStorage.removeItem(SESSION_KEY);
  }
}
