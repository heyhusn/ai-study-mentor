import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleCheck, faShieldHalved, faTriangleExclamation, faStar } from '@fortawesome/free-solid-svg-icons';

export function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={onToggle}
      className="sa-toggle"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
    >
      <span className="sa-toggle-track">
        <span className="sa-toggle-knob">
          <svg className="sa-toggle-icon sa-toggle-sun" width="13" height="13" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </svg>
          <svg className="sa-toggle-icon sa-toggle-moon" width="13" height="13" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z" />
          </svg>
        </span>
      </span>
    </button>
  );
}

export function LangSwitch({ lang, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="sa-lang-btn"
      lang={lang === 'en' ? 'ur' : 'en'}
      title="Switch English / Urdu"
    >
      <span key={lang} className="sa-lang-label">
        {lang === 'en' ? 'اردو' : 'EN'}
      </span>
    </button>
  );
}

export function HamburgerToggle({ open, onToggle, className = '' }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={open ? 'Close menu' : 'Open menu'}
      className={`inline-flex shrink-0 items-center justify-center rounded-lg border h-9 w-9 cursor-pointer ${className}`}
      style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
    >
      <span className="ae-burger-box" aria-hidden="true">
        <span className="ae-burger-line ae-burger-line-1" />
        <span className="ae-burger-line ae-burger-line-2" />
        <span className="ae-burger-line ae-burger-line-3" />
      </span>
    </button>
  );
}

export function BrandMark({ compact = false }) {
  return (
    <span className="inline-flex items-center gap-2 font-extrabold tracking-tight whitespace-nowrap" style={{ color: 'var(--ink)' }}>
      <span
        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white shadow-sm"
        style={{
          background: 'var(--brand)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
        }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M4 17 Q12 3 20 13" strokeDasharray="3 3" />
          <circle cx="4" cy="17" r="1.6" fill="currentColor" stroke="none" />
          <path d="M21.5 15.5 L20 11.5 L17.6 14.4 Z" fill="currentColor" stroke="none" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="text-[14px] sm:text-[16px] font-extrabold tracking-tight whitespace-nowrap">Abroad Ease</span>
          <span className="hidden sm:block text-[10px] font-semibold tracking-wider uppercase whitespace-nowrap" style={{ color: 'var(--gold-ink)' }}>
            Advisory &amp; Escrow
          </span>
        </span>
      )}
    </span>
  );
}

export function Badge({ tone = 'neutral', icon, children }) {
  const styles = {
    verified: { bg: 'var(--success-soft)', color: 'var(--success-ink)' },
    ocean: { bg: 'var(--ocean-soft)', color: 'var(--ocean-ink)' },
    navy: { bg: 'var(--brand-soft)', color: 'var(--brand-ink)' },
    gold: { bg: 'var(--gold-soft)', color: 'var(--gold-ink)' },
    warning: { bg: 'var(--warning-soft)', color: 'var(--warning-ink)' },
    danger: { bg: 'var(--danger-soft)', color: 'var(--danger-ink)' },
    neutral: { bg: 'var(--surface-sunken)', color: 'var(--ink-muted)' },
  };
  const s = styles[tone] || styles.neutral;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap"
      style={{ background: s.bg, color: s.color }}
    >
      {icon && <FontAwesomeIcon icon={icon} className="text-[11px]" />}
      {children}
    </span>
  );
}

export function VerifiedBadge() {
  return (
    <Badge tone="verified" icon={faCircleCheck}>
      Verified
    </Badge>
  );
}

export function EscrowBadge({ label = 'Escrow Protected' }) {
  return (
    <Badge tone="gold" icon={faShieldHalved}>
      {label}
    </Badge>
  );
}

export function CountryFlag({ country, size = 18 }) {
  const map = {
    Pakistan: 'PK',
    PK: 'PK',
    UK: 'UK',
    'United Kingdom': 'UK',
    Canada: 'CA',
    CA: 'CA',
    Australia: 'AU',
    AU: 'AU',
    Germany: 'DE',
    DE: 'DE',
  };
  const code = map[country] || 'PK';

  return (
    <span
      className="inline-block shrink-0 overflow-hidden rounded-full border shadow-xs"
      style={{ width: size, height: size, borderColor: 'rgba(148,163,184,0.35)' }}
      aria-hidden="true"
    >
      {code === 'PK' && (
        <svg viewBox="0 0 24 24" className="w-full h-full">
          <rect width="7" height="24" fill="#ffffff" />
          <rect x="7" width="17" height="24" fill="#01411c" />
          <circle cx="15.5" cy="12" r="4.8" fill="#ffffff" />
          <circle cx="16.8" cy="10.9" r="4.1" fill="#01411c" />
          <polygon points="17.5,8.2 18.2,10.1 20.1,10.1 18.6,11.2 19.1,13 17.5,11.9 15.9,13 16.4,11.2 14.9,10.1 16.8,10.1" fill="#ffffff" transform="scale(0.55) translate(14.5,8.5)" />
        </svg>
      )}
      {code === 'UK' && (
        <svg viewBox="0 0 24 24" className="w-full h-full">
          <rect width="24" height="24" fill="#012169" />
          <path d="M0 0 L24 24 M24 0 L0 24" stroke="#ffffff" strokeWidth="4.2" />
          <path d="M0 0 L24 24 M24 0 L0 24" stroke="#c8102e" strokeWidth="2.2" />
          <path d="M12 0 V24 M0 12 H24" stroke="#ffffff" strokeWidth="6" />
          <path d="M12 0 V24 M0 12 H24" stroke="#c8102e" strokeWidth="3.5" />
        </svg>
      )}
      {code === 'CA' && (
        <svg viewBox="0 0 24 24" className="w-full h-full">
          <rect width="6" height="24" fill="#d80621" />
          <rect x="6" width="12" height="24" fill="#ffffff" />
          <rect x="18" width="6" height="24" fill="#d80621" />
          <path d="M12 6 L13.2 9.2 L16 8.5 L14.5 11.2 L16.2 12.6 L13.6 13.4 L14 15.5 L12.5 14.7 L12.5 18 H11.5 V14.7 L10 15.5 L10.4 13.4 L7.8 12.6 L9.5 11.2 L8 8.5 L10.8 9.2 Z" fill="#d80621" />
        </svg>
      )}
      {code === 'AU' && (
        <svg viewBox="0 0 24 24" className="w-full h-full">
          <rect width="24" height="24" fill="#00008b" />
          <rect width="12" height="11" fill="#012169" />
          <path d="M0 0 L12 11 M12 0 L0 11" stroke="#ffffff" strokeWidth="2" />
          <path d="M6 0 V11 M0 5.5 H12" stroke="#ffffff" strokeWidth="3" />
          <path d="M6 0 V11 M0 5.5 H12" stroke="#c8102e" strokeWidth="1.6" />
          <circle cx="6" cy="17.5" r="2.2" fill="#ffffff" />
          <circle cx="17.5" cy="7" r="1.2" fill="#ffffff" />
          <circle cx="19.5" cy="12" r="1.2" fill="#ffffff" />
          <circle cx="16.5" cy="17" r="1.3" fill="#ffffff" />
        </svg>
      )}
      {code === 'DE' && (
        <svg viewBox="0 0 24 24" className="w-full h-full">
          <rect width="24" height="8" y="0" fill="#111111" />
          <rect width="24" height="8" y="8" fill="#dd0000" />
          <rect width="24" height="8" y="16" fill="#ffce00" />
        </svg>
      )}
    </span>
  );
}

export function CorridorChip({ country }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold"
      style={{ borderColor: 'var(--line)', background: 'var(--surface-raised)', color: 'var(--ink)' }}
    >
      <CountryFlag country="Pakistan" size={16} />
      <span className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
        →
      </span>
      <CountryFlag country={country} size={16} />
      <span className="pe-0.5">{country}</span>
    </span>
  );
}

export function StarRating({ rating, count }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-bold ae-tnum" style={{ color: 'var(--ink)' }}>
      <FontAwesomeIcon icon={faStar} style={{ color: 'var(--gold)' }} />
      {rating}
      {count !== undefined && (
        <span className="font-normal" style={{ color: 'var(--ink-muted)' }}>
          ({count})
        </span>
      )}
    </span>
  );
}

export function GuardNotice({ title, children, tone = 'warning' }) {
  const bg = tone === 'danger' ? 'var(--danger-soft)' : tone === 'success' ? 'var(--success-soft)' : 'var(--warning-soft)';
  const fg = tone === 'danger' ? 'var(--danger-ink)' : tone === 'success' ? 'var(--success-ink)' : 'var(--warning-ink)';
  return (
    <div className="flex items-start gap-3 rounded-xl p-3.5 text-sm" style={{ background: bg, color: 'var(--ink)' }}>
      <FontAwesomeIcon icon={tone === 'success' ? faCircleCheck : faTriangleExclamation} className="mt-0.5 text-base" style={{ color: fg }} />
      <div>
        <div className="font-bold" style={{ color: fg }}>
          {title}
        </div>
        <div className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
          {children}
        </div>
      </div>
    </div>
  );
}
