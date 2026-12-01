import Link from 'next/link';
import { SITE } from '@/lib/site';
import { TOOLS } from '@/lib/registry';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="brand">The Mule Force</Link>
            <p style={{ marginTop: 12, maxWidth: 320, fontSize: '0.93rem' }}>{SITE.description}</p>
          </div>
          <div>
            <h4>Tools</h4>
            <ul>{TOOLS.map((t) => <li key={t.slug}><Link href={`/tools/${t.slug}/`}>{t.title}</Link></li>)}</ul>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              <li><Link href="/guides/">All guides</Link></li>
              <li><Link href="/tools/">Tools hub</Link></li>
              <li><Link href="/about/">About</Link></li>
              <li><Link href="/contact/">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h4>Elsewhere</h4>
            <ul>
              <li><a href={SITE.github} target="_blank" rel="noopener">GitHub</a></li>
              <li><a href={SITE.trailblazer} target="_blank" rel="noopener">Trailblazer profile</a></li>
              <li><Link href="/privacy/">Privacy policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} The Mule Force. Salesforce and MuleSoft are trademarks of Salesforce, Inc.; this site is independent.</span>
          <span>Press <kbd>⌘ K</kbd> to search</span>
        </div>
      </div>
    </footer>
  );
}
