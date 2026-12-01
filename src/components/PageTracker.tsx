'use client';
import { useEffect } from 'react';
import { pushRecent, useFavourites } from '@/lib/store';

export function RecentTracker({ slug }: { slug: string }) {
  useEffect(() => pushRecent(slug), [slug]);
  return null;
}

export function FavButton({ slug, label = true }: { slug: string; label?: boolean }) {
  const { has, toggle } = useFavourites();
  const on = has(slug);
  return (
    <button type="button" className={`btn sm${on ? ' primary' : ''}`} onClick={() => toggle(slug)} aria-pressed={on}>
      {on ? '★' : '☆'} {label && (on ? 'Saved' : 'Save')}
    </button>
  );
}
