import type { Metadata, Viewport } from 'next';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { PortfolioIntro } from '@/components/portfolio-intro';
import { PullLamp } from '@/components/pull-lamp';
import { DesktopSmoothScroll } from '@/components/desktop-smooth-scroll';
import Script from 'next/script';
import 'lenis/dist/lenis.css';
import './globals.css';
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Syd-Max', template: '%s / Syd-Max' },
  description:
    'Muhammad Irsyad Andika (Syad). Informatics Engineering student at Universitas Pamulang, web developer, and aspiring data analyst in Indonesia. Building digital experiences, one idea at a time.',
  openGraph: {
    title: 'Syd-Max | Portfolio',
    description:
      'Building digital experiences, one idea at a time. Explore the work of Muhammad Irsyad Andika.',
    type: 'website',
    locale: 'en_US',
    siteName: 'Syad',
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: '#0B0F2D' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body id="top">
        <DesktopSmoothScroll />
        <Script
          id="portfolio-theme"
          strategy="beforeInteractive"
        >{`try { document.documentElement.dataset.theme = localStorage.getItem('syad-theme') === 'day' ? 'day' : 'night'; } catch { document.documentElement.dataset.theme = 'night'; }`}</Script>
        <PortfolioIntro>
          <PullLamp />
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <div className="site-shell">
            <Header />
            {children}
            <Footer />
          </div>
        </PortfolioIntro>
      </body>
    </html>
  );
}
