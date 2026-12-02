import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GUIDES } from '@/lib/registry';
import { readFragment } from '@/lib/content';
import LegacyContent from '@/components/LegacyContent';
import ProseContent from '@/components/ProseContent';
import ReadingProgress from '@/components/ReadingProgress';
import Toc from '@/components/Toc';
import { FavButton, RecentTracker } from '@/components/PageTracker';

import '@/styles/legacy/governor-limits.css';
import '@/styles/legacy/order-of-execution.css';
import '@/styles/legacy/apex-patterns.css';
import '@/styles/legacy/decision-matrix.css';
import '@/styles/legacy/trigger-framework.css';
import '@/styles/legacy/lwc-patterns.css';
import '@/styles/legacy/code-review.css';
import '@/styles/legacy/test-patterns.css';
import '@/styles/legacy/mulesoft-handbook.css';
import '@/styles/legacy/metadata-api.css';
import '@/styles/legacy/flow-debugging.css';
import '@/styles/legacy/integration-patterns.css';

export const dynamicParams = false;
export function generateStaticParams() { return GUIDES.map((g) => ({ slug: g.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = GUIDES.find((x) => x.slug === slug);
  return g ? { title: g.title, description: g.desc, alternates: { canonical: `/guides/${slug}/` }, openGraph: { type: 'article', title: g.title, description: g.desc } } : {};
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const idx = GUIDES.findIndex((g) => g.slug === slug);
  if (idx < 0) notFound();
  const g = GUIDES[idx];
  const html = readFragment('guides', slug);
  const prev = GUIDES[idx - 1];
  const next = GUIDES[idx + 1];
  const isArticle = g.source === 'article';
  const related = GUIDES.filter((x) => x.slug !== slug && x.tags.some((t) => g.tags.includes(t))).slice(0, 4);

  return (
    <>
      <ReadingProgress targetId="guide-body" />
      <RecentTracker slug={slug} />
      <div className="container">
        <header className="page-head">
          <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link>/<Link href="/guides/">Guides</Link>/<span>{g.title}</span></nav>
          <div className="head-row">
            <div>
              <span className="eyebrow">{g.eyebrow}</span>
              <h1>{g.title}</h1>
              <p className="lead">{g.desc}</p>
              <div className="meta-row">
                <span>⏱ {g.minutes} min read</span><span>{g.kind}</span>
                {isArticle && g.date && <span>Published {new Date(g.date).toLocaleDateString('en-US', {month:'long', day:'numeric', year:'numeric'})}</span>}
                <span className="tags">{g.tags.map((t) => <span key={t} className="chip">{t}</span>)}</span>
              </div>
            </div>
            <FavButton slug={slug} />
          </div>
        </header>

        <div className="shell">
          <div>
            <article id="guide-body" className="glass content-card">
              {isArticle
                ? <ProseContent html={html} />
                : <LegacyContent html={html} slug={slug} needsToolkit />}
            </article>
            <nav className="pager" aria-label="More guides">
              {prev ? <Link href={`/guides/${prev.slug}/`} className="glass lift"><small>← Previous</small><b>{prev.title}</b></Link> : <span />}
              {next ? <Link href={`/guides/${next.slug}/`} className="glass lift next"><small>Next →</small><b>{next.title}</b></Link> : <span />}
            </nav>
          </div>
          <aside className="aside">
            <Toc targetId="guide-body" />
            <div className="glass box">
              <h4>Related</h4>
              <ul>{related.map((r) => <li key={r.slug}><Link className="item" href={`/guides/${r.slug}/`}><span>{r.icon}</span>{r.title}</Link></li>)}</ul>
            </div>
            <div className="glass box">
              <h4>Tools</h4>
              <ul>
                <li><Link className="item" href="/tools/soql-builder/">🔍 SOQL builder</Link></li>
                <li><Link className="item" href="/tools/apex-builder/">🛠️ Apex builder</Link></li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
