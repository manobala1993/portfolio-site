'use client';
import { useEffect, useRef, type ReactNode, type CSSProperties } from 'react';

/** Fades children up as they scroll into view. Content is visible without JS thanks to the .reveal.in fallback below. */
export default function Reveal({ children, delay = 0, className = '', as: Tag = 'div', style }: {
  children: ReactNode; delay?: number; className?: string; as?: 'div' | 'section' | 'li'; style?: CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { el.classList.add('in'); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const T = Tag as any;
  return <T ref={ref} className={`reveal ${className}`} style={{ ['--d' as string]: `${delay}ms`, ...style }}>{children}</T>;
}
