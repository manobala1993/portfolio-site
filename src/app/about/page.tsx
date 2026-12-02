import type { Metadata } from 'next';
import Link from 'next/link';
import Reveal from '@/components/Reveal';
import { SITE } from '@/lib/site';
import { NowYear, YearsWord } from '@/components/Experience';

export const metadata: Metadata = { title: 'About', description: 'The story behind The Mule Force: a developer who bridges Salesforce and MuleSoft.', alternates: { canonical: '/about/' } };

const JOURNEY = [
  { y: '2018', t: 'The Beginning', r: 'Junior Salesforce Developer', p: "Started in the Salesforce ecosystem and fell in love with the platform's flexibility and power. Within months, earned the Platform Developer I and Administrator certifications.", tags: ['Platform Developer I', 'Administrator'] },
  { y: '2019', t: 'The Integration Challenge', r: 'Salesforce Developer', p: "Faced a first major integration project, connecting Salesforce to a complex SAP system. Point-to-point integration wasn't scalable, which led to MuleSoft and API-led connectivity.", tags: ['First MuleSoft project', 'API-led architecture'] },
  { y: '2020', t: 'Building Dual Expertise', r: 'Integration Specialist', p: 'Earned Platform Developer II and Service Cloud Consultant while deepening MuleSoft skills: DataWeave, error-handling patterns and CloudHub deployment. Became the go-to person for complex integrations.', tags: ['Platform Developer II', 'Service Cloud Consultant'] },
  { y: '2022', t: 'Expanding Horizons', r: 'Senior Integration Developer', p: 'Led Experience Cloud implementations with custom portals integrated to backend systems through MuleSoft. Started building CI/CD pipelines for both Salesforce and MuleSoft with Azure DevOps.', tags: ['Experience Cloud', 'Azure CI/CD'] },
  { y: '2024', t: 'Data Cloud Pioneer', r: 'Integration Architect', p: 'Specialised in Salesforce Data Cloud integrations, connecting Snowflake warehouses to unified customer profiles, with identity-resolution strategies and real-time activation patterns.', tags: ['Data Cloud', 'Snowflake'] },
  { y: '2025', t: 'Giving Back', r: 'Trailblazer & Mentor', p: 'Reached Agentblazer Champion and Ranger status, and started The Mule Force to share real-world integration scenarios with the community.', tags: ['Agentblazer Champion', 'Ranger'] },
];
const VALUES = [
  { i: '🎯', t: 'Practical solutions', p: 'Theory matters, but the focus is on solutions that work in production.' },
  { i: '📚', t: 'Continuous learning', p: 'Platforms evolve quickly; staying current with features and patterns is part of the job.' },
  { i: '🤝', t: 'Knowledge sharing', p: 'Teaching is the best way to solidify knowledge, so everything here is shared openly.' },
  { i: '🔍', t: 'Debugging mastery', p: 'Building is one skill. Finding and fixing production issues quickly is another.' },
];

export default function About() {
  return (
    <div className="container">
      <header className="page-head">
        <span className="eyebrow">About</span>
        <h1>The story behind <span className="grad-text">The Mule Force</span></h1>
        <p className="lead">How a curious developer became a bridge between two powerful platforms, solving integration challenges that others said were impossible.</p>
      </header>

      <div className="container narrow" style={{ padding: 0, margin: '0 0 56px' }}>
        <div className="prose">
          <p>Every developer has a moment when they realise that solving complex problems isn't just about writing code. It is about understanding how different systems communicate, how data flows across platforms, and how to make enterprise applications work together seamlessly.</p>
          <p>For me, that moment came when I was tasked with integrating a legacy system with Salesforce. Everyone said it would take months. I knew there had to be a better way. That is when I discovered MuleSoft, and my journey into enterprise integration truly began.</p>
          <p>Today I carry deep expertise in both Salesforce and MuleSoft, a combination that lets me solve problems single-platform developers often struggle with. This is my story.</p>
        </div>
      </div>

      <section className="section tight">
        <Reveal className="section-head"><span className="eyebrow">Journey</span><h2><YearsWord /> years across two platforms</h2></Reveal>
        <div className="timeline">
          {JOURNEY.map((j, i) => (
            <Reveal key={j.y} delay={i * 40} className="glass tl-item">
              <span className="tl-year">{j.y}</span><h3>{j.t}</h3><span className="tl-role">{j.r}</span>
              <p>{j.p}</p><div className="tags">{j.tags.map((t) => <span className="chip" key={t}>{t}</span>)}</div>
            </Reveal>
          ))}
          <Reveal className="glass tl-item">
            <span className="tl-year"><NowYear /></span><h3>Still building</h3><span className="tl-role">Integration Architect &amp; Trailblazer</span>
            <p>Every year brings new platform releases and new integration problems. This site is where the lessons from them get written down.</p>
          </Reveal>
        </div>
      </section>

      <section className="section tight">
        <Reveal className="section-head"><span className="eyebrow">Philosophy</span><h2>The best integrations are invisible</h2></Reveal>
        <Reveal className="glass quote">“Users shouldn't know they're working across multiple systems. They should just experience seamless functionality.”</Reveal>
        <div className="container narrow prose" style={{ padding: 0, margin: '28px 0 0' }}>
          <p>Whether I'm building a MuleSoft API, crafting an Apex trigger or designing a Data Cloud integration, I always ask: how can I make this simpler, more reliable and easier to debug?</p>
          <p>Dual expertise isn't just knowing two platforms. It is understanding how they complement each other: when to use a Platform Event versus a MuleSoft flow, when to process data in Salesforce versus the integration layer, and how to leverage the strengths of both.</p>
        </div>
      </section>

      <section className="section tight">
        <Reveal className="section-head"><span className="eyebrow">Values</span><h2>What I value</h2></Reveal>
        <div className="values">{VALUES.map((v, i) => <Reveal key={v.t} delay={i * 70} className="glass value"><span className="ic">{v.i}</span><h3>{v.t}</h3><p>{v.p}</p></Reveal>)}</div>
      </section>

      <section className="section tight">
        <Reveal className="glass impact">
          <div className="stat"><b>142</b><span>Trailhead badges</span></div>
          <div className="stat"><b>116K+</b><span>Trailhead points</span></div>
          <div className="stat"><b>4</b><span>Salesforce certifications</span></div>
          <div className="stat"><b>50+</b><span>Integrations built</span></div>
        </Reveal>
      </section>

      <section className="section tight" style={{ paddingBottom: 72 }}>
        <Reveal className="glass cta">
          <h2>Let's connect</h2>
          <p>Facing a tough integration challenge, or just want to talk Salesforce and MuleSoft? I'd love to hear from you.</p>
          <div className="row">
            <a className="btn primary" href={SITE.trailblazer} target="_blank" rel="noopener">View my Trailblazer profile</a>
            <Link className="btn" href="/guides/">Browse guides</Link>
            <Link className="btn" href="/contact/">Get in touch</Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
