'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GUIDES, TOOLS } from '@/lib/registry';

type Item = { id: string; group: string; title: string; sub: string; icon: string; href?: string; run?: () => void; hay: string };

const PAGES: Item[] = [
  { id: 'p-home', group: 'Pages', title: 'Home', sub: 'The Mule Force', icon: '🏠', href: '/', hay: 'home' },
  { id: 'p-tools', group: 'Pages', title: 'All tools', sub: 'Interactive tools hub', icon: '🧰', href: '/tools/', hay: 'tools hub' },
  { id: 'p-guides', group: 'Pages', title: 'All guides', sub: 'Reference, patterns and articles', icon: '📚', href: '/guides/', hay: 'guides library articles' },
  { id: 'p-about', group: 'Pages', title: 'About', sub: 'The story behind the site', icon: '👋', href: '/about/', hay: 'about story journey' },
  { id: 'p-contact', group: 'Pages', title: 'Contact', sub: 'Get in touch', icon: '✉️', href: '/contact/', hay: 'contact email hire' },
];

export default function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const items = useMemo<Item[]>(() => [
    ...TOOLS.map((t) => ({ id: 't-' + t.slug, group: 'Tools', title: t.title, sub: t.blurb, icon: t.icon, href: `/tools/${t.slug}/`, hay: `${t.title} ${t.desc} ${t.tags.join(' ')}`.toLowerCase() })),
    ...GUIDES.map((g) => ({ id: 'g-' + g.slug, group: 'Guides', title: g.title, sub: `${g.kind} · ${g.tags.join(', ')}`, icon: g.icon, href: `/guides/${g.slug}/`, hay: `${g.title} ${g.desc} ${g.tags.join(' ')} ${g.kind}`.toLowerCase() })),
    ...PAGES,
    { id: 'a-theme', group: 'Actions', title: 'Toggle light / dark theme', sub: 'Switch appearance', icon: '🌗', hay: 'theme dark light appearance mode',
      run: () => { const d = document.documentElement; const n = d.dataset.theme === 'light' ? 'dark' : 'light'; d.dataset.theme = n; try { localStorage.setItem('tmf-theme', n); } catch { /* ignore */ } } },
  ], []);

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return items.filter((i) => i.group !== 'Pages' || i.id === 'p-home').slice(0, 9);
    return items
      .map((i) => ({ i, score: terms.every((t) => i.hay.includes(t)) ? terms.reduce((s, t) => s + (i.title.toLowerCase().includes(t) ? 3 : 1), 0) : 0 }))
      .filter((r) => r.score).sort((a, b) => b.score - a.score).map((r) => r.i).slice(0, 12);
  }, [q, items]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o); }
      else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)) { e.preventDefault(); setOpen(true); }
      else if (e.key === 'Escape') setOpen(false);
    };
    const openIt = () => setOpen(true);
    window.addEventListener('keydown', key);
    window.addEventListener('open-palette', openIt);
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('open-palette', openIt); };
  }, []);
  useEffect(() => { if (open) { setQ(''); setSel(0); setTimeout(() => input.current?.focus(), 20); document.body.style.overflow = 'hidden'; } else document.body.style.overflow = ''; }, [open]);
  useEffect(() => setSel(0), [q]);
  useEffect(() => { listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }, [sel]);

  const go = (i?: Item) => { if (!i) return; setOpen(false); if (i.href) router.push(i.href); else i.run?.(); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); go(results[sel]); }
  };

  if (!open) return null;
  let last = '';
  return (
    <div className="palette-back" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }} role="dialog" aria-modal="true" aria-label="Search">
      <div className="palette glass" onKeyDown={onKey}>
        <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tools, guides and pages…" aria-label="Search" />
        <ul ref={listRef} role="listbox">
          {results.length === 0 && <li style={{ cursor: 'default' }}><div className="tx"><b>No results for “{q}”</b><span>Try “apex”, “limits” or “oauth”.</span></div></li>}
          {results.map((r, idx) => {
            const head = r.group !== last ? <li key={'h' + r.group} className="grp" role="presentation">{r.group}</li> : null;
            last = r.group;
            return [head,
              <li key={r.id} role="option" aria-selected={idx === sel} onMouseEnter={() => setSel(idx)} onClick={() => go(r)}>
                <span className="ic">{r.icon}</span><div className="tx"><b>{r.title}</b><span>{r.sub}</span></div><em>↵</em>
              </li>];
          })}
        </ul>
        <div className="palette-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span></div>
      </div>
    </div>
  );
}
