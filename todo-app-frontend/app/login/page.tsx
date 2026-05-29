'use client';

import { FormEvent, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { writeSession } from '@/lib/storage';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');

  const webAuthnSupported = useMemo(() => {
    if (typeof window === 'undefined') {
      return false;
    }
    return typeof window.PublicKeyCredential !== 'undefined';
  }, []);

  function setSessionCookie(value: string) {
    const maxAge = 60 * 60 * 24 * 7;
    document.cookie = `qw_session=${value}; path=/; max-age=${maxAge}; samesite=lax`;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');

    const trimmed = username.trim();
    if (!trimmed) {
      setError('Username is required');
      return;
    }

    writeSession({ username: trimmed, createdAt: new Date().toISOString() });
    setSessionCookie(trimmed);
    router.push('/');
  }

  return (
    <main className="shell" style={{ maxWidth: 580 }}>
      <section className="card stack">
        <div>
          <h1 style={{ margin: 0 }}>Passkey Login</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            Frontend mode for workshop: uses local session simulation while preserving WebAuthn-first UX.
          </p>
        </div>

        <div className="chip" style={{ width: 'fit-content' }}>
          WebAuthn support: {webAuthnSupported ? 'available' : 'not detected in this browser'}
        </div>

        <form onSubmit={handleSubmit} className="stack">
          <div>
            <label htmlFor="username">Username</label>
            <input
              data-testid="username-input"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="team-member"
              autoComplete="username"
            />
          </div>

          {error ? <p className="danger" style={{ margin: 0 }}>{error}</p> : null}

          <button data-testid="login-submit" type="submit" className="btn">Continue</button>
        </form>
      </section>
    </main>
  );
}
