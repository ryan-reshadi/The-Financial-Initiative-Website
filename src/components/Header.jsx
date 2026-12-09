import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import Logo from './Logo';
import { CONTACT_EMAIL } from '../data/programs';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Programs', to: '/programs' },
  { label: 'Tools', to: '/tools' },
  { label: 'Legal Advocacy', to: '/legal-advocacy' },
  { label: 'About', to: '/about' },
  { label: 'News', to: '/news' },
  { label: 'Get Involved', to: '/get-involved' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef(null);
  const panelRef = useRef(null);
  const { pathname } = useLocation();
  const isActive = (to) =>
    pathname === to || (to === '/programs' && pathname.startsWith('/programs/'));

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    panelRef.current?.focus();

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      toggleRef.current?.focus();
    };
  }, [menuOpen]);

  return (
    <>
      <header className="site-header">
      <div className="site-header__inner">
        <Link className="brand-link" to="/" aria-label="The Financial Initiative — Home">
          <Logo variant="duo" />
        </Link>

        <nav className="desktop-nav" aria-label="Primary">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="nav-link"
              aria-current={isActive(link.to) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
          <a className="btn btn--red nav-contact" href={`mailto:${CONTACT_EMAIL}`}>
            Contact
          </a>
        </nav>

        <button
          type="button"
          className="menu-toggle"
          ref={toggleRef}
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="square"
            aria-hidden="true"
            focusable="false"
          >
            {menuOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </>
            ) : (
              <>
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </button>
      </div>

        <div className="scroll-progress" aria-hidden="true" />
      </header>

      {createPortal(
        <div id="mobile-menu" className={`mobile-menu${menuOpen ? ' is-open' : ''}`}>
        <nav className="mobile-menu__panel" aria-label="Mobile" ref={panelRef} tabIndex={-1}>
          {navLinks.map((link, index) => (
            <Link
              key={link.to}
              to={link.to}
              className="mobile-menu__link"
              style={{ '--i': index }}
              aria-current={isActive(link.to) ? 'page' : undefined}
            >
              {link.label}
              <span aria-hidden="true">→</span>
            </Link>
          ))}
          <a className="btn btn--primary mobile-menu__cta" href={`mailto:${CONTACT_EMAIL}`}>
            Contact Us
          </a>
        </nav>
        </div>,
        document.body
      )}
    </>
  );
}
