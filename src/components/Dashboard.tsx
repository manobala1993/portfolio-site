'use client';
import Link from 'next/link';
import { GUIDES, TOOLS } from '@/lib/registry';
import { useStoredList } from '@/lib/store';

const lookup = (slug: string) => {
  const t = TOOLS.find((x) => x.slug === slug);
  if (t) return { title: t.title, icon: t.icon, href: `/tools/${t.slug}/` };
  const g = GUIDES.find((x) => x.slug === slug);
  return g ? { title: g.title, icon: g.icon, href: `/guides/${g.slug}/` } : null;
};

/** Personal dashboard: favourites and recently opened pages, kept in this browser only. */
export default function Dashboard() {
  const [favs] = useStoredList('tmf-favs');
  const [recent] = useStoredList('tmf-recent');
  const row = (title: string, slugs: string[], empty: string) => {
    const items = slugs.map(lookup).filter(Boolean) as { title: string; icon: string; href: string }[];
    return (
      <div className="dash-row">
        <h3>{title}</h3>
        {items.length ? items.map((i) => <Link key={i.href} href={i.href} className="mini"><span>{i.icon}</span>{i.title}</Link>) : <span className="none">{empty}</span>}
      </div>
    );
  };
  return (
    <div className="glass dash" aria-label="Your dashboard">
      {row('★ Saved', favs, 'Star a tool to pin it here.')}
      {row('Recently used', recent, 'Tools and guides you open will show up here.')}
      <div className="none" style={{ fontSize: '0.78rem' }}>Stored only in this browser. Nothing is sent anywhere.</div>
    </div>
  );
}
