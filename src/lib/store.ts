'use client';
import { useCallback, useEffect, useState } from 'react';

/** Tiny localStorage-backed list shared across components via a window event. Storage failures are swallowed. */
function read(key: string): string[] {
  try { const v = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}
function write(key: string, val: string[]) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* ignore */ }
  window.dispatchEvent(new CustomEvent('tmf-store', { detail: key }));
}

export function useStoredList(key: string) {
  const [list, setList] = useState<string[]>([]);
  useEffect(() => {
    const sync = (e?: Event) => { if (!e || (e as CustomEvent).detail === key || e.type === 'storage') setList(read(key)); };
    sync();
    window.addEventListener('tmf-store', sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener('tmf-store', sync); window.removeEventListener('storage', sync); };
  }, [key]);
  return [list, (next: string[]) => write(key, next)] as const;
}

export function useFavourites() {
  const [favs, set] = useStoredList('tmf-favs');
  const toggle = useCallback((slug: string) => set(favs.includes(slug) ? favs.filter((s) => s !== slug) : [...favs, slug]), [favs, set]);
  return { favs, toggle, has: (s: string) => favs.includes(s) };
}

export function pushRecent(slug: string) {
  const cur = read('tmf-recent').filter((s) => s !== slug);
  write('tmf-recent', [slug, ...cur].slice(0, 6));
}
