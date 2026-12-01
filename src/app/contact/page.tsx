import type { Metadata } from 'next';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { title: 'Contact', description: 'Get in touch with The Mule Force.', alternates: { canonical: '/contact/' } };

export default function Contact() {
  return (
    <div className="container" style={{ paddingBottom: 72 }}>
      <header className="page-head">
        <span className="eyebrow">Contact</span>
        <h1>Let's build something good together</h1>
        <p className="lead">Questions about a guide, a bug in a tool, or an idea for the next one? Reach out through any of these.</p>
      </header>
      <div className="channels">
        {SITE.contactEmail && (
          <a className="glass lift channel" href={`mailto:${SITE.contactEmail}`}><h3>✉️ Email</h3><p>{SITE.contactEmail}</p></a>
        )}
        <a className="glass lift channel" href={SITE.github} target="_blank" rel="noopener"><h3>💻 GitHub</h3><p>Source for this site, plus issues and suggestions for the tools.</p></a>
        <a className="glass lift channel" href={SITE.trailblazer} target="_blank" rel="noopener"><h3>🏔️ Trailblazer</h3><p>Certifications, badges and community activity.</p></a>
      </div>
    </div>
  );
}
