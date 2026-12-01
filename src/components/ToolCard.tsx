'use client';
import Link from 'next/link';
import type { Tool } from '@/lib/registry';
import { useFavourites } from '@/lib/store';
import { Arrow } from './Icons';

export default function ToolCard({ tool }: { tool: Tool }) {
  const { has, toggle } = useFavourites();
  const on = has(tool.slug);
  return (
    <div
      className="glass lift tool-card"
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`); }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div className="tool-icon">{tool.icon}</div>
        <button className={`fav-btn${on ? ' on' : ''}`} onClick={() => toggle(tool.slug)} aria-pressed={on} aria-label={on ? `Remove ${tool.title} from dashboard` : `Save ${tool.title} to dashboard`} title="Save to dashboard">{on ? '★' : '☆'}</button>
      </div>
      <h3>{tool.title}</h3>
      <p>{tool.blurb}.</p>
      <div className="card-foot">
        <div className="tags">{tool.tags.slice(0, 3).map((t) => <span key={t} className="chip">{t}</span>)}</div>
        <Link href={`/tools/${tool.slug}/`} className="go stretch">Open <Arrow /></Link>
      </div>
    </div>
  );
}
