'use client';
import { useEffect, useState } from 'react';

/** Builds an "On this page" list from the h2s inside the article and highlights the one being read. */
export default function Toc({ targetId }: { targetId: string }) {
  const [heads, setHeads] = useState<{ id: string; text: string }[]>([]);
  const [active, setActive] = useState('');
  useEffect(() => {
    const root = document.getElementById(targetId);
    if (!root) return;
    const hs = Array.from(root.querySelectorAll('h2')).map((h, i) => {
      if (!h.id) h.id = 'section-' + (i + 1);
      return { id: h.id, text: (h.textContent || '').trim() };
    });
    setHeads(hs);
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-20% 0px -70% 0px' });
    root.querySelectorAll('h2').forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [targetId]);
  if (heads.length < 3) return null;
  return (
    <div className="glass box toc">
      <h4>On this page</h4>
      {heads.map((h) => <a key={h.id} href={`#${h.id}`} className={active === h.id ? 'active' : ''}>{h.text}</a>)}
    </div>
  );
}
