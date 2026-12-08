import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TOOLS } from '@/lib/registry';
import { readFragment } from '@/lib/content';
import LegacyContent from '@/components/LegacyContent';
import { FavButton, RecentTracker } from '@/components/PageTracker';

import '@/styles/legacy/soql-builder.css';
import '@/styles/legacy/apex-builder.css';
import '@/styles/legacy/api-explorer.css';
import '@/styles/legacy/file-converter.css';
import '@/styles/legacy/arch-builder.css';
import '@/styles/legacy/mule-visualizer.css';

export const dynamicParams = false;
export function generateStaticParams() { return TOOLS.map((t) => ({ slug: t.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const t = TOOLS.find((x) => x.slug === slug);
  return t ? { title: t.title, description: t.desc, alternates: { canonical: `/tools/${slug}/` } } : {};
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = TOOLS.find((t) => t.slug === slug);
  if (!tool) notFound();
  const html = readFragment('tools', slug);
  const others = TOOLS.filter((t) => t.slug !== slug);
  return (
    <div className="container">
      <RecentTracker slug={slug} />
      <header className="page-head">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link>/<Link href="/tools/">Tools</Link>/<span>{tool.title}</span></nav>
        <div className="head-row">
          <div>
            <span className="eyebrow">{tool.eyebrow}</span>
            <h1>{tool.title}</h1>
            <p className="lead">{tool.desc}</p>
          </div>
          <FavButton slug={slug} />
        </div>
      </header>
      <div className="shell">
        <div className="glass content-card">
          <LegacyContent html={html} slug={slug} needsToolkit={slug !== 'api-explorer' && slug !== 'file-converter' && slug !== 'arch-builder' && slug !== 'mule-visualizer'} needsExplorer={slug === 'api-explorer'} needsFileConverter={slug === 'file-converter'} needsArchBuilder={slug === 'arch-builder'} needsMuleVisualizer={slug === 'mule-visualizer'} />
        </div>
        <aside className="aside">
          <div className="glass box">
            <h4>More tools</h4>
            <ul>{others.map((t) => <li key={t.slug}><Link className="item" href={`/tools/${t.slug}/`}><span>{t.icon}</span>{t.title}</Link></li>)}</ul>
          </div>
          <div className="glass box">
            <h4>Related guides</h4>
            <ul>
              <li><Link className="item" href="/guides/governor-limits/">⚡ Governor limits</Link></li>
              <li><Link className="item" href="/guides/apex-patterns/">🧩 Apex patterns</Link></li>
              <li><Link className="item" href="/guides/integration-patterns/">🔗 Integration patterns</Link></li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
