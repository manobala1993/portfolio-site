'use client';
import { useEffect, useRef } from 'react';

export default function ReadingProgress({ targetId }: { targetId: string }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = document.getElementById(targetId);
    const update = () => {
      if (!el || !bar.current) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      const done = Math.min(Math.max(-r.top + 80, 0), Math.max(total, 1));
      bar.current.style.transform = `scaleX(${total > 0 ? done / total : 1})`;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [targetId]);
  return <div ref={bar} className="progress" role="progressbar" aria-label="Reading progress" />;
}
