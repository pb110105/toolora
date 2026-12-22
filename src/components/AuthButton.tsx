
'use client';

import { useEffect, useState } from 'react';

type User = {
  id: string;
  email: string;
  name: string | null;
};

export function AuthButton({
  locale
}: {
  locale: 'vi' | 'en';
}) {
  const vi = locale === 'vi';

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function checkSession() {
      try {
        const response = await fetch('/api/auth/me', {
          credentials: 'same-origin',
          cache: 'no-store',
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error('Session unavailable');
        }

        const data = await response.json();

        if (data.authenticated === true && data.user) {
          setUser(data.user);
        } else if (data.authenticated === false) {
          setUser(null);
        } else {
          throw new Error('Invalid session response');
        }

        setError(false);
      } catch {
        if (!controller.signal.aborted) {
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void checkSession();

    return () => controller.abort();
  }, []);

  async function logout() {
    setLoggingOut(true);
    setLogoutError(false);

    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store'
      });

      if (!response.ok) {
        throw new Error('Logout failed');
      }

      setUser(null);
      window.location.reload();
    } catch {
      setLogoutError(true);
    } finally {
      setLoggingOut(false);
    }
  }

  if (loading) {
    return (
      <button className="secondary auth-button" disabled>
        ...
      </button>
    );
  }

  if (error) {
    return (
      <button
        className="secondary auth-button"
        onClick={() => window.location.reload()}
      >
        {vi ? 'Thử lại' : 'Retry'}
      </button>
    );
  }

  if (!user) {
    return (
      <a
        className="secondary auth-button"
        href="/api/auth/google/start"
        aria-label={
          vi
            ? 'Đăng nhập bằng Google'
            : 'Sign in with Google'
        }
      >
        <span className="auth-google">G</span>

        <span className="auth-label">
          {vi ? 'Đăng nhập' : 'Sign in'}
        </span>
      </a>
    );
  }

  const displayName = user.name || user.email;
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <details className="auth-account">
      <summary
        className="secondary auth-button"
        aria-label={vi ? 'Tài khoản' : 'Account'}
      >
        <span className="auth-avatar">
          {initial}
        </span>

        <span className="auth-label">
          {vi ? 'Tài khoản' : 'Account'}
        </span>

        <span className="auth-label">⌄</span>
      </summary>

      <div className="auth-menu">
        <div className="auth-profile">
          <span className="auth-avatar">
            {initial}
          </span>

          <div className="auth-profile-info">
            <strong>{displayName}</strong>
            <small>{user.email}</small>
          </div>
        </div>

        <button
          className="auth-logout"
          disabled={loggingOut}
          onClick={logout}
        >
          {loggingOut
            ? vi
              ? 'Đang đăng xuất...'
              : 'Signing out...'
            : vi
              ? 'Đăng xuất'
              : 'Sign out'}
        </button>

        {logoutError && (
          <p role="alert" className="error">
            {vi
              ? 'Đăng xuất thất bại. Vui lòng thử lại.'
              : 'Sign out failed. Please retry.'}
          </p>
        )}
      </div>
    </details>
  );
}
