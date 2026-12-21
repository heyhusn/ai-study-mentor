import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCalendarCheck,
  faUserGraduate,
  faComments,
  faWandMagicSparkles,
  faCompass,
  faListCheck,
  faAward,
  faChalkboardUser,
  faHouseChimney,
  faUsers,
  faChartColumn,
  faBell,
  faReceipt,
  faGear,
  faShieldHalved,
  faArrowRightToBracket,
  faUserTie,
  faUserShield,
  faImages,
} from '@fortawesome/free-solid-svg-icons';
import { useApp } from '../../context/AppContext';
import { MentorAvatar } from '../ui/GigCard';
import { BrandMark, HamburgerToggle, LangSwitch, ThemeToggle } from '../ui/Primitives';
import { RouteMotion } from './RouteMotion';

const STUDENT_NAV = [
  { section: 'Overview', items: [
    { to: '/app/bookings', label: 'My Bookings', icon: faCalendarCheck },
    { to: '/app/mentors', label: 'Find Mentors', icon: faUserGraduate },
    { to: '/app/messages', label: 'Messages', icon: faComments, badgeKey: 'messages' },
  ]},
  { section: 'AI & Planning', items: [
    { to: '/app/assistant', label: 'AI Counselor', icon: faWandMagicSparkles },
    { to: '/app/recommender', label: 'University Matcher', icon: faCompass },
    { to: '/app/checklist', label: 'Checklist & Vault', icon: faListCheck },
    { to: '/app/scholarships', label: 'Scholarships', icon: faAward },
    { to: '/app/professors', label: 'Professor Finder', icon: faChalkboardUser },
    { to: '/app/housing', label: 'Housing & Local', icon: faHouseChimney },
  ]},
  { section: 'Community & Account', items: [
    { to: '/app/community', label: 'Community', icon: faUsers },
    { to: '/app/admits', label: 'Admits & Rejects', icon: faChartColumn },
    { to: '/app/guides', label: 'Country Guides', icon: faCompass },
    { to: '/app/billing', label: 'Escrow & Billing', icon: faReceipt },
    { to: '/app/notifications', label: 'Notifications', icon: faBell, badgeKey: 'notifs' },
    { to: '/app/settings', label: 'Profile & Settings', icon: faGear },
  ]},
];

const MENTOR_NAV = [
  { section: 'Mentor Portal', items: [
    { to: '/app/mentor-dashboard', label: 'Sessions & Requests', icon: faUserTie },
    { to: '/app/mentor-gigs', label: 'My Gigs', icon: faImages },
    { to: '/app/messages', label: 'Student Messages', icon: faComments },
    { to: '/app/mentor-payouts', label: 'Escrow Payouts', icon: faReceipt },
    { to: '/app/community', label: 'Community', icon: faUsers },
  ]},
];

const ADMIN_NAV = [
  { section: 'Trust & Operations', items: [
    { to: '/app/admin', label: 'Admin Console', icon: faUserShield },
    { to: '/app/admits', label: 'Admit Records', icon: faChartColumn },
    { to: '/app/guides', label: 'Verified Guides', icon: faShieldHalved },
  ]},
];

export function AppShell() {
  const { data, theme, toggleTheme, lang, toggleLang, role, setRole } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  const me = data?.mentors?.find((m) => m.id === data?.currentMentorId);
  const unreadNotifs = data?.notifications?.filter((n) => n.unread).length || 0;
  const activeNav = role === 'admin' ? ADMIN_NAV : role === 'mentor' ? MENTOR_NAV : STUDENT_NAV;

  const pageTitle = (() => {
    for (const grp of [...STUDENT_NAV, ...MENTOR_NAV, ...ADMIN_NAV]) {
      const hit = grp.items.find((i) => location.pathname.startsWith(i.to));
      if (hit) return hit.label;
    }
    return 'Abroad Ease Workspace';
  })();

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="px-3 pb-4 pt-2">
        <Link to="/" className="no-underline">
          <BrandMark />
        </Link>
      </div>

      {/* Role Switcher */}
      <div className="mx-2 mb-3 rounded-xl p-1 grid grid-cols-3 gap-1 text-[11px] font-bold" style={{ background: 'var(--surface-sunken)' }}>
        {[
          { id: 'student', label: 'Student', to: '/app/assistant' },
          { id: 'mentor', label: 'Mentor', to: '/app/mentor-dashboard' },
          { id: 'admin', label: 'Admin', to: '/app/admin' },
        ].map((r) => (
          <Link
            key={r.id}
            to={r.to}
            onClick={() => {
              setRole(r.id);
              setDrawerOpen(false);
            }}
            className="rounded-lg py-1.5 text-center transition"
            style={{
              background: role === r.id ? 'var(--brand)' : 'transparent',
              color: role === r.id ? '#fff' : 'var(--ink-muted)',
            }}
          >
            {r.label}
          </Link>
        ))}
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto px-2 pb-4">
        {activeNav.map((group) => (
          <div key={group.section}>
            <div className="px-3 pb-1.5 text-[11px] font-bold tracking-wider uppercase" style={{ color: 'var(--ink-muted)' }}>
              {group.section}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const badge = item.badgeKey === 'notifs' ? unreadNotifs : item.badgeKey === 'messages' ? data?.chatThreads?.length : 0;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                        isActive ? 'font-bold shadow-xs' : 'hover:opacity-90'
                      }`
                    }
                    style={({ isActive }) => ({
                      background: isActive ? 'var(--brand-soft)' : 'transparent',
                      color: isActive ? 'var(--brand-ink)' : 'var(--ink-muted)',
                    })}
                  >
                    <FontAwesomeIcon icon={item.icon} className="w-4 text-center" />
                    <span className="flex-1 truncate">{item.label}</span>
                    {badge > 0 && (
                      <span
                        className="rounded-full px-2 py-0.5 text-[11px] font-bold"
                        style={{ background: 'var(--ocean-soft)', color: 'var(--ocean-ink)' }}
                      >
                        {badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Brightness / Theme Toggle inside Mobile Drawer */}
      <div
        className="lg:hidden mx-2 mb-2 rounded-xl border px-3 py-2 flex items-center justify-between"
        style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
      >
        <span className="text-xs font-bold" style={{ color: 'var(--ink)' }}>
          {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
        </span>
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </div>

      <div className="mt-auto border-t p-3 flex items-center gap-3" style={{ borderColor: 'var(--line)' }}>
        {role === 'mentor' && me ? (
          <MentorAvatar mentor={me} size={36} />
        ) : (
          <span
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold text-white"
            style={{ background: 'var(--brand)' }}
          >
            {data?.studentProfile?.initials || 'SK'}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold" style={{ color: 'var(--ink)' }}>
            {role === 'admin' ? 'Admin Console' : role === 'mentor' ? me?.name || 'Mentor' : data?.studentProfile?.name || 'Sara Khan'}
          </div>
          <div className="truncate text-xs" style={{ color: 'var(--ink-muted)' }}>
            {role === 'admin' ? 'RBAC · Super Admin' : role === 'mentor' ? `Verified ${me?.country || ''} Mentor` : `${data?.studentProfile?.destination || 'UK'} · ${data?.studentProfile?.level || 'Masters'}`}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--surface)', color: 'var(--ink)' }}>
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:flex w-64 shrink-0 flex-col border-e sticky top-0 h-screen"
        style={{ background: 'var(--surface-raised)', borderColor: 'var(--line)' }}
      >
        {navContent}
      </aside>

      {/* 120fps Slide-Opacity Mobile Drawer */}
      <div className="ae-drawer-wrap lg:!hidden" data-open={drawerOpen} aria-hidden={!drawerOpen}>
        <div className="ae-drawer-backdrop" onClick={() => setDrawerOpen(false)} />
        <aside className="ae-drawer-panel p-2 overflow-y-auto">
          {navContent}
        </aside>
      </div>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header
          className="ae-app-header sticky top-0 z-50 h-16 border-b px-2 sm:px-6 flex items-center gap-2 sm:gap-3"
          style={{ background: 'var(--surface-raised)', borderColor: 'var(--line)' }}
        >
          <HamburgerToggle open={drawerOpen} onToggle={() => setDrawerOpen((o) => !o)} className="lg:!hidden" />
          <h1 className="ae-app-header-title text-sm sm:text-lg font-bold truncate min-w-0" style={{ color: 'var(--ink)' }}>
            {pageTitle}
          </h1>

          <div className="ms-auto flex items-center gap-1.5 sm:gap-3 shrink-0">
            <LangSwitch lang={lang} onToggle={toggleLang} />
            <span className="hidden sm:inline-flex">
              <ThemeToggle theme={theme} onToggle={toggleTheme} />
            </span>
            <Link
              to="/app/notifications"
              className="relative inline-flex items-center justify-center rounded-lg border h-8 w-8"
              style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
              aria-label="Notifications"
            >
              <FontAwesomeIcon icon={faBell} />
              {unreadNotifs > 0 && (
                <span className="absolute -top-1 -end-1 h-4 w-4 rounded-full text-[10px] font-bold grid place-items-center text-white" style={{ background: 'var(--ocean)' }}>
                  {unreadNotifs}
                </span>
              )}
            </Link>
            <Link
              to="/signin"
              aria-label="Sign in"
              title="Sign in"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border h-8 w-8 sm:w-auto sm:px-2.5 text-xs font-semibold"
              style={{ borderColor: 'var(--line)', color: 'var(--ink-muted)' }}
            >
              <FontAwesomeIcon icon={faArrowRightToBracket} />
              <span className="hidden sm:inline">Sign in</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 min-w-0 p-3 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto pb-36 lg:pb-10">
          <RouteMotion>
            <Outlet />
          </RouteMotion>
        </main>
      </div>

      {/* Instagram-Style Floating Mobile Bottom Navbar */}
      <nav className="ae-ig-nav lg:!hidden" aria-label="Bottom navigation">
        {[
          { to: '/app/assistant', label: 'AI Chat', icon: faWandMagicSparkles },
          { to: '/app/recommender', label: 'Match', icon: faCompass },
          { to: '/app/mentors', label: 'Mentors', icon: faUserGraduate },
          { to: '/app/bookings', label: 'Bookings', icon: faCalendarCheck },
        ].map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className="ae-ig-tab"
          >
            <FontAwesomeIcon icon={tab.icon} className="ae-ig-icon" />
            <span>{tab.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
