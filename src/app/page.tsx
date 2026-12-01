import Link from 'next/link';
import { GUIDES, TOOLS } from '@/lib/registry';
import FlowVisual from '@/components/FlowVisual';
import Reveal from '@/components/Reveal';
import ToolCard from '@/components/ToolCard';
import { Arrow } from '@/components/Icons';
import { SITE } from '@/lib/site';

export default function Home() {
  const featured = GUIDES[0];
  const rest = GUIDES.slice(1, 7);
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="badge-live"><i />Free · no sign-up · updated nightly</span>
            <h1>Engineering tools for <span className="grad-text">MuleSoft &amp; Salesforce</span> developers.</h1>
            <p className="lead">Interactive builders, battle-tested reference guides and real integration scenarios, written by a practising developer and built to be used on the job.</p>
            <div className="hero-cta">
              <Link href="/tools/" className="btn primary">Explore the tools <span style={{ width: 16, display: 'inline-flex' }}><Arrow /></span></Link>
              <Link href="/guides/" className="btn">Browse guides</Link>
            </div>
            <div className="hero-hint">Jump anywhere with <kbd>⌘ K</kbd> or <kbd>/</kbd></div>
          </div>
          <Reveal><FlowVisual /></Reveal>
        </div>
      </section>

      <section className="section tight">
        <div className="container">
          <Reveal className="glass stats">
            <div className="stat"><b>{TOOLS.length}</b><span>interactive tools</span></div>
            <div className="stat"><b>{GUIDES.length}</b><span>guides &amp; references</span></div>
            <div className="stat"><b>0</b><span>sign-ups or paywalls</span></div>
            <div className="stat"><b>Nightly</b><span>API health checks</span></div>
          </Reveal>
        </div>
      </section>

      <section className="section" id="tools">
        <div className="container">
          <Reveal className="section-head">
            <span className="eyebrow">Tools</span>
            <h2>Built for the work you do every day</h2>
            <p>Each tool is a focused, standalone page. Star the ones you use and they appear on your dashboard.</p>
          </Reveal>
          <div className="tool-grid">
            {TOOLS.map((t, i) => <Reveal key={t.slug} delay={i * 90}><ToolCard tool={t} /></Reveal>)}
          </div>
        </div>
      </section>

      <section className="section" id="guides">
        <div className="container">
          <Reveal className="section-head">
            <span className="eyebrow">Guides</span>
            <h2>Reference you will actually keep open</h2>
            <p>Patterns, limits and integration playbooks, searchable and filterable by topic.</p>
          </Reveal>
          <Reveal>
            <Link href={`/guides/${featured.slug}/`} className="glass lift featured">
              <div className="featured-art" aria-hidden>{featured.icon}</div>
              <div className="featured-body">
                <div className="tags">{featured.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
                <span className="eyebrow" style={{ marginTop: 14 }}>Featured article · {featured.minutes} min read</span>
                <h3>{featured.title}</h3>
                <p>{featured.desc}</p>
                <span className="go" style={{ display: 'inline-flex', gap: 6, alignItems: 'center', color: 'var(--accent)', fontWeight: 700 }}>Read the article <span style={{ width: 16 }}><Arrow /></span></span>
              </div>
            </Link>
          </Reveal>
          <div className="guide-grid">
            {rest.map((g, i) => (
              <Reveal key={g.slug} delay={(i % 3) * 80}>
                <article className="glass lift guide-card">
                  <div className="meta"><span className="guide-icon">{g.icon}</span><span>{g.kind} · {g.minutes} min</span></div>
                  <h3><Link href={`/guides/${g.slug}/`} className="stretch">{g.title}</Link></h3>
                  <p>{g.desc}</p>
                  <div className="tags">{g.tags.slice(0, 3).map((t) => <span key={t} className="chip">{t}</span>)}</div>
                </article>
              </Reveal>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 32 }}><Link href="/guides/" className="btn">View all {GUIDES.length} guides</Link></div>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <Reveal className="glass panel">
            <span className="eyebrow">Why trust it</span>
            <h2 style={{ fontSize: '1.7rem', marginTop: 10 }}>Written from production experience</h2>
            <p>These pages come from real Salesforce and MuleSoft delivery work: data migrations, financial-systems integrations and API-led connectivity, not from vendor marketing.</p>
            <Link href="/about/" className="btn sm">Read the story</Link>
          </Reveal>
          <Reveal className="glass panel" delay={100}>
            <span className="eyebrow">What you get</span>
            <ul className="checklist" style={{ marginTop: 16 }}>
              <li>Tools that run entirely in your browser; your queries and code are never uploaded</li>
              <li>Public APIs re-checked every night, with status, speed and CORS labels</li>
              <li>Code you can paste: SOQL, Apex, cURL, JavaScript and Mule 4</li>
              <li>Light and dark themes, keyboard search, and printable references</li>
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="section tight">
        <div className="container">
          <Reveal className="glass cta">
            <h2>Working on a MuleSoft or Salesforce project?</h2>
            <p>Questions, corrections or ideas for the next tool are all welcome.</p>
            <div className="row">
              <Link href="/contact/" className="btn primary">Get in touch</Link>
              <a href={SITE.github} className="btn" target="_blank" rel="noopener">GitHub</a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
