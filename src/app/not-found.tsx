import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container" style={{ padding: '110px 24px', textAlign: 'center' }}>
      <span className="eyebrow">404</span>
      <h1 style={{ fontSize: 'clamp(2.4rem,6vw,4rem)', marginTop: 12 }}>This page <span className="grad-text">isn't here</span></h1>
      <p className="lead" style={{ margin: '0 auto 28px', maxWidth: 520 }}>The link may be old: the site was rebuilt and some addresses changed. Try search, or head to a section.</p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link className="btn primary" href="/tools/">Tools</Link><Link className="btn" href="/guides/">Guides</Link><Link className="btn" href="/">Home</Link>
      </div>
    </div>
  );
}
