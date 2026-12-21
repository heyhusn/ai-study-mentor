import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faArrowRightToBracket } from '@fortawesome/free-solid-svg-icons';
import { useApp } from '../../context/AppContext';
import { BrandMark, HamburgerToggle, LangSwitch, ThemeToggle } from '../ui/Primitives';

export function PublicHeader() {
  const { theme, toggleTheme, lang, toggleLang, t } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header
        className="sticky top-0 z-50 border-b backdrop-blur-md ae-fade-down"
        style={{
          background: theme === 'light' ? 'rgba(255,255,255,0.94)' : '#0c0c0e',
          borderColor: 'var(--line)',
        }}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <HamburgerToggle open={menuOpen} onToggle={() => setMenuOpen((o) => !o)} className="lg:!hidden" />
            <Link to="/" className="no-underline min-w-0">
              <BrandMark />
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold whitespace-nowrap" style={{ color: 'var(--ink-muted)' }}>
            <Link to="/app/assistant" className="inline-flex items-center gap-1 hover:opacity-80" style={{ color: 'var(--ink)' }}>
              {t.navAssistant}
              <FontAwesomeIcon icon={faChevronDown} className="text-[10px] opacity-60" />
            </Link>
            <Link to="/app/recommender" className="hover:opacity-80" style={{ color: 'var(--ink-muted)' }}>
              {t.navRecommender}
            </Link>
            <Link to="/app/mentors" className="hover:opacity-80" style={{ color: 'var(--ink-muted)' }}>
              {t.navMentors}
            </Link>
            <Link to="/app/guides" className="hover:opacity-80" style={{ color: 'var(--ink-muted)' }}>
              {t.navGuides}
            </Link>
            <Link to="/mentor-apply" className="hover:opacity-80" style={{ color: 'var(--ink-muted)' }}>
              {t.navBecomeMentor}
            </Link>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <LangSwitch lang={lang} onToggle={toggleLang} />
            <span className="hidden sm:inline-flex">
              <ThemeToggle theme={theme} onToggle={toggleTheme} />
            </span>
            <Link
              to="/signin"
              aria-label={t.signIn}
              title={t.signIn}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border h-9 w-9 sm:w-auto sm:px-3 text-sm font-semibold"
              style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
            >
              <FontAwesomeIcon icon={faArrowRightToBracket} />
              <span className="hidden sm:inline">{t.signIn}</span>
            </Link>
            <Link to="/app/assistant" className="ae-cta-gold rounded-lg px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap">
              {t.bookCta}
            </Link>
          </div>
        </div>
      </header>

      {/* 120fps Mobile Slide-Opacity Drawer for Landing */}
      <div className="ae-drawer-wrap lg:!hidden" data-open={menuOpen} aria-hidden={!menuOpen}>
        <div className="ae-drawer-backdrop" onClick={() => setMenuOpen(false)} />
        <aside className="ae-drawer-panel p-4 flex flex-col justify-between overflow-y-auto">
          <nav className="flex flex-col gap-1" aria-label="Mobile menu">
            {[
              { to: '/app/assistant', label: t.navAssistant },
              { to: '/app/recommender', label: t.navRecommender },
              { to: '/app/mentors', label: t.navMentors },
              { to: '/app/guides', label: t.navGuides },
              { to: '/mentor-apply', label: t.navBecomeMentor },
              { to: '/signin', label: t.signIn },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3.5 py-3 text-sm font-bold no-underline"
                style={{ color: 'var(--ink)' }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Brightness / Theme Switch inside Hamburger Menu */}
          <div
            className="mt-4 rounded-xl border px-3.5 py-3 flex items-center justify-between"
            style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
          >
            <span className="text-xs font-bold" style={{ color: 'var(--ink)' }}>
              {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
            </span>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
        </aside>
      </div>
    </>
  );
}
