'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ALL_TAGS, GUIDES } from '@/lib/registry';

export default function GuidesBrowser() {
  const [q, setQ] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const list = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return GUIDES.filter((g) => {
      const hay = `${g.title} ${g.desc} ${g.tags.join(' ')}`.toLowerCase();
      return terms.every((t) => hay.includes(t)) && tags.every((t) => g.tags.includes(t));
    });
  }, [q, tags]);
  const toggle = (t: string) => setTags((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));

  return (
    <>
      <div className="filter-bar">
        <input className="filter-input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter guides…" aria-label="Filter guides" />
        {ALL_TAGS.map((t) => <button key={t} className="chip" aria-pressed={tags.includes(t)} onClick={() => toggle(t)}>{t}</button>)}
        {(tags.length > 0 || q) && <button className="chip" onClick={() => { setTags([]); setQ(''); }}>Clear</button>}
      </div>
      <p style={{ fontSize: '0.86rem', color: 'var(--muted)' }} aria-live="polite">{list.length} of {GUIDES.length} guides</p>
      {list.length === 0 ? <div className="glass empty-state">No guides match those filters.</div> : (
        <div className="guide-grid">
          {list.map((g) => (
            <article key={g.slug} className="glass lift guide-card">
              <div className="meta"><span className="guide-icon">{g.icon}</span><span>{g.kind} · {g.minutes} min</span></div>
              <h3><Link href={`/guides/${g.slug}/`} className="stretch">{g.title}</Link></h3>
              <p>{g.desc}</p>
              <div className="tags">{g.tags.slice(0, 3).map((t) => <span key={t} className="chip">{t}</span>)}</div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
