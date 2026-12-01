import type { Metadata } from 'next';
import GuidesBrowser from '@/components/GuidesBrowser';

export const metadata: Metadata = { title: 'Guides', description: 'Reference guides, patterns and articles for Salesforce and MuleSoft developers.', alternates: { canonical: '/guides/' } };

export default function GuidesPage() {
  return (
    <div className="container">
      <header className="page-head">
        <span className="eyebrow">Guides</span>
        <h1>Guides &amp; reference</h1>
        <p className="lead">Search or filter by topic. Every guide has reading progress and keyboard search.</p>
      </header>
      <div style={{ paddingBottom: 56 }}><GuidesBrowser /></div>
    </div>
  );
}
