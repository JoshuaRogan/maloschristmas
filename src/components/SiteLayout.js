import React, { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';

export default function SiteLayout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }

    const scrollToSection = () => {
      const section = document.getElementById(hash.slice(1));
      if (section) section.scrollIntoView();
      return Boolean(section);
    };

    if (scrollToSection()) return;

    // The homepage sections render after the contest data arrives.
    const main = document.getElementById('main-content');
    const observer = new MutationObserver(() => {
      if (scrollToSection()) observer.disconnect();
    });
    observer.observe(main, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname, hash]);

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="site-header">
        <div className="site-inner site-header-inner">
          <Link className="site-brand" to="/">
            <span className="site-mark" aria-hidden="true">
              ✦
            </span>
            Malos Christmas
          </Link>
          <nav className="site-nav" aria-label="Main navigation">
            <Link
              to="/"
              aria-current={pathname === '/' && hash !== '#records' ? 'page' : undefined}
            >
              Contest
            </Link>
            <Link
              to="/winner-images"
              aria-current={pathname === '/winner-images' ? 'page' : undefined}
            >
              Winner photos
            </Link>
            <Link
              to="/#records"
              aria-current={pathname === '/' && hash === '#records' ? 'location' : undefined}
            >
              All-time records
            </Link>
            <Link className="site-slideshow-link" to="/slideshow">
              <span aria-hidden="true">▶</span>
              TV slideshow
            </Link>
          </nav>
        </div>
      </header>
      <main className="site-main" id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="site-inner">
          <span>© {new Date().getFullYear()} Malos Family</span>
          <Link to="/winner-images">Winner photos</Link>
        </div>
      </footer>
    </>
  );
}
