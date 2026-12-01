'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Bolt, Menu, Search } from './Icons';
import ThemeToggle from './ThemeToggle';

const NAV = [
  { href: '/tools/', label: 'Tools' },
  { href: '/guides/', label: 'Guides' },
  { href: '/about/', label: 'About' },
  { href: '/contact/', label: 'Contact' },
];

export default function Header() {
  const path = usePathname() || '/';
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [mac, setMac] = useState(true);

  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform));
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => setOpen(false), [path]);

  return (
    <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
      <div className="container">
        <div className="bar">
          <Link href="/" className="brand" aria-label="The Mule Force, home">
            <span className="brand-mark"><Bolt /></span>The Mule Force
          </Link>
          <nav className={`nav${open ? ' open' : ''}`} aria-label="Primary">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={path.startsWith(n.href) ? 'page' : undefined}>{n.label}</Link>
            ))}
          </nav>
          <div className="header-spacer" />
          <button className="search-trigger" onClick={() => window.dispatchEvent(new Event('open-palette'))} aria-label="Search the site">
            <Search /><span>Search tools &amp; guides</span><kbd>{mac ? '⌘' : 'Ctrl'} K</kbd>
          </button>
          <ThemeToggle />
          <button className="icon-btn menu-btn" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}><Menu /></button>
        </div>
      </div>
    </header>
  );
}
