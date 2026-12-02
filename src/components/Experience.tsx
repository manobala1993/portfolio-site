'use client';
import { useEffect, useState } from 'react';
import { CAREER_START_YEAR } from '@/lib/site';

const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen'];

export const yearsSince = (now: Date = new Date()) => Math.max(0, now.getFullYear() - CAREER_START_YEAR);

/** "Eight" (or "8" past fifteen). Computed from today's date. The build-time value is replaced on load, so it stays correct between deploys. */
export function YearsWord({ lower = false }: { lower?: boolean }) {
  const [n, setN] = useState(yearsSince());
  useEffect(() => setN(yearsSince()), []);
  const w = n < WORDS.length ? WORDS[n] : String(n);
  return <span suppressHydrationWarning>{lower ? w.toLowerCase() : w}</span>;
}

export function YearsNumber() {
  const [n, setN] = useState(yearsSince());
  useEffect(() => setN(yearsSince()), []);
  return <span suppressHydrationWarning>{n}</span>;
}

/** Closing timeline entry: always shows the current year. */
export function NowYear() {
  const [y, setY] = useState(new Date().getFullYear());
  useEffect(() => setY(new Date().getFullYear()), []);
  return <span suppressHydrationWarning>{y}</span>;
}
