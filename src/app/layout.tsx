import type { Metadata, Viewport } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CommandPalette from '@/components/CommandPalette';
import { SITE } from '@/lib/site';
import '@/styles/globals.css';
import '@/styles/legacy.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: { title: SITE.name, description: SITE.description, url: SITE.url, siteName: SITE.name, type: 'website' },
  twitter: { card: 'summary_large_image', title: SITE.name, description: SITE.description },
  alternates: { canonical: '/' },
  icons: { icon: '/favicon.svg' },
};
export const viewport: Viewport = { themeColor: '#050a17' };

// Runs before first paint so there is no flash of the wrong theme.
const themeScript = `try{var t=localStorage.getItem('tmf-theme');if(!t&&window.matchMedia('(prefers-color-scheme: light)').matches)t='light';document.documentElement.dataset.theme=t||'dark'}catch(e){document.documentElement.dataset.theme='dark'}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <noscript><style>{'.reveal{opacity:1!important;transform:none!important}'}</style></noscript>
      </head>
      <body>
        <div className="ambient" aria-hidden><span className="orb o1" /><span className="orb o2" /><span className="orb o3" /></div>
        <a href="#main" className="skip">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <CommandPalette />
      </body>
    </html>
  );
}
