'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from './Icons';

// Shared header and footer wrap every page through app/layout.js.
export default function Shell({ children }) {
  const pathname = usePathname();
  const isDiscoverPage = pathname === '/' || pathname.startsWith('/destinations');

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to content</a>
      <header className="site-header">
        <div className="header-inner">
          <Link href="/" className="brand" aria-label="Travel Gallery Tracker home">
            <span className="brand-icon"><Icon name="compass" size={27} /></span>
            <span>Travel Gallery<span className="brand-sub">T R A C K E R</span></span>
          </Link>
          <nav className="main-nav" aria-label="Main navigation">
            <Link className={pathname === '/requests' ? 'active' : ''} href="/requests">Suggest a place</Link>
            <Link className={isDiscoverPage ? 'active' : ''} href="/">Discover</Link>
            <Link className={pathname === '/my-trips' ? 'active' : ''} href="/my-trips">
              <Icon name="bookmark" size={17} />My trips
            </Link>
          </nav>
          <Link href="/admin" className={`admin-link ${pathname.startsWith('/admin') ? 'active' : ''}`}>
            <Icon name="grid" size={17} /><span>Manage destinations</span>
          </Link>
        </div>
      </header>
      <main id="main-content">{children}</main>
      <footer className="footer">
        <div>
          <span className="footer-brand"><Icon name="compass" />Travel Gallery Tracker</span>
          <p>Collect places. Make memories.</p>
        </div>
        <div className="footer-links"><span>Thailand edition</span><Link href="/credits">Photo credits</Link></div>
      </footer>
    </>
  );
}
