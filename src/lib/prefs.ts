// Visitor preferences are saved in localStorage AND a one-year cookie, so they survive when one of them is blocked or cleared.
const YEAR = 60 * 60 * 24 * 365;

function readCookie(key: string) {
  const match = document.cookie.match(new RegExp(`(?:^|; )${key}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export function readPref(key: string): string | null {
  try { const value = localStorage.getItem(key); if (value) return value; } catch { /* Storage can be blocked. */ }
  try { return readCookie(key); } catch { return null; }
}

export function writePref(key: string, value: string | null) {
  try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* Fall back to the cookie. */ }
  try { document.cookie = value === null ? `${key}=; path=/; max-age=0; SameSite=Lax` : `${key}=${encodeURIComponent(value)}; path=/; max-age=${YEAR}; SameSite=Lax`; } catch { /* Session-only. */ }
}
