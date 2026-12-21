import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTriangleExclamation,
  faRotateRight,
  faHouse,
  faCompass,
  faServer,
  faShieldHalved,
} from '@fortawesome/free-solid-svg-icons';
import { PublicHeader } from '../../components/layout/PublicHeader';

export function NotFound404() {
  return (
    <div className="min-h-screen flex flex-col ae-geo-bg" style={{ color: 'var(--ink)' }}>
      <PublicHeader />
      <main className="flex-1 flex items-center justify-center p-4 py-16">
        <div className="ae-card max-w-xl w-full p-8 sm:p-10 text-center space-y-5 ae-fade-up">
          <div
            className="mx-auto grid h-16 w-16 place-items-center rounded-2xl text-2xl"
            style={{ background: 'var(--ocean-soft)', color: 'var(--ocean-ink)' }}
          >
            <FontAwesomeIcon icon={faCompass} />
          </div>
          <div className="space-y-2">
            <span
              className="inline-block rounded-full px-3 py-1 text-xs font-extrabold tracking-widest uppercase"
              style={{ background: 'var(--brand-soft)', color: 'var(--brand-ink)' }}
            >
              Error 404 · Page Not Found
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              This route is not on our map
            </h1>
            <p className="text-sm leading-relaxed max-w-md mx-auto" style={{ color: 'var(--ink-muted)' }}>
              The page you requested could not be found or has moved. Return home or jump straight to the AI Counselor and University Matcher.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/"
              className="ae-cta-gold rounded-xl px-5 py-2.5 text-sm font-bold inline-flex items-center gap-2 no-underline"
            >
              <FontAwesomeIcon icon={faHouse} />
              <span>Back to Home</span>
            </Link>
            <Link
              to="/app/assistant"
              className="rounded-xl border px-5 py-2.5 text-sm font-bold inline-flex items-center gap-2 no-underline"
              style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
            >
              <span>Open AI Counselor</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export function ServiceUnavailable503({ onRetry, errorDetail }) {
  return (
    <div className="min-h-screen flex flex-col ae-geo-bg" style={{ color: 'var(--ink)' }}>
      <PublicHeader />
      <main className="flex-1 flex items-center justify-center p-4 py-16">
        <div className="ae-card max-w-xl w-full p-8 sm:p-10 text-center space-y-5 ae-fade-up">
          <div
            className="mx-auto grid h-16 w-16 place-items-center rounded-2xl text-2xl"
            style={{ background: 'var(--danger-soft)', color: 'var(--danger-ink)' }}
          >
            <FontAwesomeIcon icon={faServer} />
          </div>
          <div className="space-y-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold tracking-widest uppercase"
              style={{ background: 'var(--warning-soft)', color: 'var(--warning-ink)' }}
            >
              <FontAwesomeIcon icon={faTriangleExclamation} />
              Error 503 · Service Unavailable
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Backend server is currently offline
            </h1>
            <p className="text-sm leading-relaxed max-w-md mx-auto" style={{ color: 'var(--ink-muted)' }}>
              The Abroad Ease Node.js API server could not be reached. Please ensure the backend service is running on port 5000 and try again.
            </p>
            {errorDetail && (
              <div
                className="rounded-xl border px-3 py-2 text-xs font-mono mx-auto max-w-md"
                style={{ borderColor: 'var(--line)', background: 'var(--surface-sunken)', color: 'var(--ink-muted)' }}
              >
                {errorDetail}
              </div>
            )}
          </div>
          <div
            className="rounded-xl p-3.5 text-xs flex items-center justify-center gap-2"
            style={{ background: 'var(--surface-sunken)', color: 'var(--ink-muted)' }}
          >
            <FontAwesomeIcon icon={faShieldHalved} style={{ color: 'var(--ocean)' }} />
            <span>Your verified checklists and escrow records stay safely persisted once the API reconnects.</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onRetry || (() => window.location.reload())}
              className="ae-cta-gold rounded-xl px-5 py-2.5 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <FontAwesomeIcon icon={faRotateRight} />
              <span>Retry Connection</span>
            </button>
            <Link
              to="/"
              className="rounded-xl border px-5 py-2.5 text-sm font-bold inline-flex items-center gap-2 no-underline"
              style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
            >
              <FontAwesomeIcon icon={faHouse} />
              <span>Landing Page</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
