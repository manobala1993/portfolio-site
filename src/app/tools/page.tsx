import type { Metadata } from 'next';
import Link from 'next/link';
import { TOOLS } from '@/lib/registry';
import Dashboard from '@/components/Dashboard';
import ToolCard from '@/components/ToolCard';

export const metadata: Metadata = { title: 'Tools', description: 'Free interactive tools for Salesforce and MuleSoft developers.', alternates: { canonical: '/tools/' } };

export default function ToolsPage() {
  return (
    <div className="container">
      <header className="page-head">
        <span className="eyebrow">Tools</span>
        <h1>Interactive tools</h1>
        <p className="lead">Focused utilities that run in your browser. Star a tool to pin it to your dashboard.</p>
      </header>
      <Dashboard />
      <div className="tool-grid" style={{ margin: '28px 0 40px' }}>{TOOLS.map((t) => <ToolCard key={t.slug} tool={t} />)}</div>
      <div className="glass panel" style={{ marginBottom: 48 }}>
        <span className="eyebrow">Also available</span>
        <p style={{ margin: '10px 0 0' }}>
          Earlier utilities from the old site still work as standalone pages:{' '}
          <a href="/extras/pdf-editor.html">PDF editor</a>, <a href="/extras/timesheetgenerator.html">timesheet generator</a>,{' '}
          <a href="/extras/budget.html">budget</a>, <a href="/extras/solarCalculator.html">solar calculator</a> and <a href="/extras/tech.html">tech</a>.
        </p>
      </div>
    </div>
  );
}
