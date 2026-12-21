import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faShieldHalved,
  faStar,
  faWandMagicSparkles,
  faCompass,
  faUserGraduate,
  faCalendarCheck,
  faVideo,
  faBuildingColumns,
  faGlobe,
  faChartLine,
  faLock,
} from '@fortawesome/free-solid-svg-icons';
import { PublicHeader } from '../../components/layout/PublicHeader';
import { MentorAvatar } from '../../components/ui/GigCard';
import { useApp } from '../../context/AppContext';
import { CorridorChip, CountryFlag, EscrowBadge, StarRating, VerifiedBadge, BrandMark } from '../../components/ui/Primitives';
import { StarfieldBackground } from '../../components/ui/StarfieldBackground';

export function Landing() {
  const { data, t } = useApp();
  const mentors = data?.mentors?.slice(0, 3) || [];

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--surface)', color: 'var(--ink)' }}>
      <PublicHeader />

      {/* Hero Section with Smooth Live Animated Starfield Background */}
      <section className="relative overflow-hidden border-b ae-geo-bg" style={{ borderColor: 'var(--line)' }}>
        <StarfieldBackground />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6 ae-fade-left">
            <span
              className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold tracking-wide"
              style={{ background: 'var(--ocean-soft)', color: 'var(--ocean-ink)' }}
            >
              <FontAwesomeIcon icon={faShieldHalved} />
              {t.heroPill}
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-[1.12]" style={{ color: 'var(--ink)' }}>
              {t.heroTitle1}
              <br />
              <span className="ae-hero-accent">
                {t.heroTitle2}
              </span>
            </h1>

            <p className="text-base sm:text-lg leading-relaxed max-w-xl" style={{ color: 'var(--ink-muted)' }}>
              {t.heroSub}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to="/app/assistant"
                className="ae-cta-gold inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-bold"
              >
                <FontAwesomeIcon icon={faWandMagicSparkles} />
                <span>{t.heroPrimary}</span>
                <FontAwesomeIcon icon={faArrowRight} className="text-xs" />
              </Link>
              <Link
                to="/app/mentors"
                className="inline-flex items-center gap-2 rounded-xl border px-6 py-3.5 text-sm font-bold transition hover:opacity-85"
                style={{
                  background: 'var(--surface-raised)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                <FontAwesomeIcon icon={faUserGraduate} style={{ color: 'var(--ocean)' }} />
                <span>{t.heroSecondary}</span>
              </Link>
            </div>

            {/* Social Proof Row matching example.jpg */}
            <div className="pt-5 mt-4 border-t flex flex-wrap items-center gap-6" style={{ borderColor: 'var(--line)' }}>
              <div className="flex items-center gap-3" style={{ color: 'var(--ink-muted)' }}>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: 'var(--surface-sunken)' }} title="Hybrid RAG">
                  <FontAwesomeIcon icon={faWandMagicSparkles} />
                </span>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: 'var(--surface-sunken)' }} title="Verified Universities">
                  <FontAwesomeIcon icon={faBuildingColumns} />
                </span>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: 'var(--surface-sunken)' }} title="Escrow Security">
                  <FontAwesomeIcon icon={faLock} />
                </span>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: 'var(--surface-sunken)' }} title="Global Routes">
                  <FontAwesomeIcon icon={faGlobe} />
                </span>
              </div>
              <div className="h-8 w-px hidden sm:block" style={{ background: 'var(--line)' }} />
              <div>
                <div className="flex items-center gap-1.5">
                  <CountryFlag country="Pakistan" size={16} />
                  <span className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>→</span>
                  <CountryFlag country="UK" size={16} />
                  <CountryFlag country="Canada" size={16} />
                  <CountryFlag country="Australia" size={16} />
                  <CountryFlag country="Germany" size={16} />
                </div>
                <p className="text-xs font-medium mt-1" style={{ color: 'var(--ink-muted)' }}>
                  Built for Pakistani students targeting UK, Canada, Australia &amp; Germany
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Photo + Floating Stat Boxes (just like example.jpg) */}
          <div className="lg:col-span-6 relative lg:ps-6 ae-fade-right" style={{ animationDelay: '90ms' }}>
            <div className="relative mx-auto max-w-lg">
              {/* Framed hero photograph */}
              <div
                className="overflow-hidden rounded-2xl border-2 shadow-2xl"
                style={{ borderColor: 'var(--line)', background: 'var(--surface-raised)' }}
              >
                <img
                  src="/images/hero-workshop.jpg"
                  alt="Abroad Ease strategy and study abroad counseling session"
                  className="w-full h-[360px] sm:h-[400px] object-cover"
                />
              </div>

              {/* Top-Right Floating Card (like 15+ Years Industry Expertise in example.jpg) */}
              <div className="ae-floating-badge ae-fade-down absolute -top-4 -right-3 sm:-right-6 rounded-2xl px-4 py-3 max-w-[205px]" style={{ animationDelay: '160ms' }}>
                <div className="text-xl font-extrabold ae-tnum" style={{ color: 'var(--ink)' }}>
                  30+ / Country
                </div>
                <div className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                  Verified UK, CA, AU &amp; DE Universities
                </div>
              </div>

              {/* Bottom-Left Floating Card with Sparkline (like Client Growth: +42% YoY in example.jpg) */}
              <div className="ae-floating-badge absolute -bottom-5 -left-2 sm:-left-6 rounded-2xl px-4 py-3 w-[210px]">
                <div className="text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
                  Grounded Citation Rate:
                </div>
                <div className="text-xl font-extrabold ae-tnum" style={{ color: 'var(--ink)' }}>
                  100% Verified
                </div>
                <svg viewBox="0 0 180 42" className="mt-1.5 w-full h-9" fill="none">
                  <defs>
                    <linearGradient id="aeSparkGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="var(--brand)" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M4 36 C32 30, 48 24, 72 26 C96 28, 118 14, 144 12 L174 5 L174 40 L4 40 Z"
                    fill="url(#aeSparkGrad)"
                  />
                  <path
                    d="M4 36 C32 30, 48 24, 72 26 C96 28, 118 14, 144 12 L174 5"
                    stroke="var(--brand)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path d="M168 4 L175 5 L172 12" stroke="var(--brand)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold tracking-widest uppercase" style={{ color: 'var(--ocean)' }}>
              Integrated FYP Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
              From First Question to Verified Offer &amp; Arrival
            </h2>
          </div>
          <Link to="/app/recommender" className="text-sm font-bold inline-flex items-center gap-1.5" style={{ color: 'var(--ocean)' }}>
            Open Safe / Target / Reach Recommender <FontAwesomeIcon icon={faArrowRight} />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: faWandMagicSparkles,
              step: '01 · Grounded AI',
              title: 'Ask in English or Roman Urdu',
              desc: 'Hybrid retrieval + deterministic numeric guard verifies every fee and deadline against official sources.',
              to: '/app/assistant',
            },
            {
              icon: faCompass,
              step: '02 · MCDM Matcher',
              title: 'Safe / Target / Reach List',
              desc: 'Normalize your Pakistani CGPA/percentage and inspect transparent eligibility evidence for each program.',
              to: '/app/recommender',
            },
            {
              icon: faShieldHalved,
              step: '03 · Escrow Sandbox',
              title: 'Book Verified Mentors',
              desc: 'Pay via Safepay/Stripe sandbox. Funds stay in escrow until you confirm your 1-on-1 session completed.',
              to: '/app/mentors',
            },
            {
              icon: faVideo,
              step: '04 · Live Session & Map',
              title: 'Video Call & Housing',
              desc: 'Join secure video rooms, masked WebSocket chat, and browse verified student accommodation near campus.',
              to: '/app/housing',
            },
          ].map((item) => (
            <Link key={item.step} to={item.to} className="ae-card ae-card-hover p-6 flex flex-col gap-3 no-underline">
              <div className="flex items-center justify-between">
                <span
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white"
                  style={{ background: 'var(--brand)' }}
                >
                  <FontAwesomeIcon icon={item.icon} />
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--ocean-ink)' }}>
                  {item.step}
                </span>
              </div>
              <h3 className="text-base font-bold mt-1" style={{ color: 'var(--ink)' }}>
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                {item.desc}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Framed Visual Feature Grid using all Uploaded Photos */}
      <section className="border-y py-16" style={{ background: 'var(--surface-raised)', borderColor: 'var(--line)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-bold tracking-widest uppercase" style={{ color: 'var(--ocean)' }}>
              Built for Trust &amp; Transparency
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
              Explore Every Portal in One Platform
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                img: '/images/counseling-1on1.jpg',
                badge: '1-on-1 Advisory',
                title: 'Verified Pakistani Alumni Mentors',
                desc: 'Book mentors enrolled at Manchester, Waterloo, Leeds, and Melbourne with OCR-verified student proof.',
                to: '/app/mentors',
              },
              {
                img: '/images/analytics-dashboard.jpg',
                badge: 'AI & Escrow Telemetry',
                title: 'Admin Trust & Cost Console',
                desc: 'Monitor RAG faithfulness, semantic cache savings, source-change hash diffs, and double-entry escrow ledgers.',
                to: '/app/admin',
              },
              {
                img: '/images/campus-students.jpg',
                badge: 'Peer Community',
                title: 'Verified Admits & Country Guides',
                desc: 'Browse real Pakistani admit profiles, HEC/IBCC attestation steps, and UK/Canada/Australia checklists.',
                to: '/app/admits',
              },
              {
                img: '/images/mentor-campus-walk.jpg',
                badge: 'Geo-Aware Resources',
                title: 'Campus Housing & Local Services',
                desc: 'Compare verified student residences by distance & budget alongside official IELTS and IOM centres.',
                to: '/app/housing',
              },
              {
                img: '/images/advisory-boardroom.jpg',
                badge: 'SOP & Interview Prep',
                title: 'Application Checklist & SOP Rubric',
                desc: 'Track deadlines, store encrypted documents, and get non-ghostwriting rubric feedback on your SOP draft.',
                to: '/app/checklist',
              },
              {
                img: '/images/hero-workshop.jpg',
                badge: 'Safe / Target / Reach',
                title: 'Explainable MCDM Recommender',
                desc: 'Adjust academic, IELTS, budget, and ranking weights live to compute your personalized shortlist.',
                to: '/app/recommender',
              },
            ].map((card) => (
              <Link key={card.title} to={card.to} className="ae-card ae-card-hover overflow-hidden flex flex-col no-underline group">
                <div className="relative h-48 overflow-hidden border-b" style={{ borderColor: 'var(--line)' }}>
                  <img
                    src={card.img}
                    alt={card.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <span
                    className="absolute top-3 left-3 rounded-full px-3 py-1 text-[11px] font-bold shadow-sm"
                    style={{ background: 'rgba(15, 35, 66, 0.88)', color: '#fff', border: '1px solid rgba(212,175,55,0.6)' }}
                  >
                    {card.badge}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col gap-2">
                  <h3 className="text-base font-bold" style={{ color: 'var(--ink)' }}>
                    {card.title}
                  </h3>
                  <p className="text-sm leading-relaxed flex-1" style={{ color: 'var(--ink-muted)' }}>
                    {card.desc}
                  </p>
                  <span className="text-xs font-bold inline-flex items-center gap-1.5 pt-1" style={{ color: 'var(--ocean)' }}>
                    Open module <FontAwesomeIcon icon={faArrowRight} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Verified Mentors + Country Corridors */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold tracking-widest uppercase" style={{ color: 'var(--ocean)' }}>
              Verified Marketplace
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
              Talk to Someone Who Already Made the Move
            </h2>
          </div>
          <EscrowBadge label="100% Sandbox Escrow Protected" />
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {mentors.map((m) => (
            <Link key={m.id} to={`/app/mentors/${m.id}`} className="ae-card ae-card-hover p-5 flex flex-col gap-4 no-underline">
              <div className="flex items-center gap-3.5">
                <MentorAvatar mentor={m} size={48} className="border" />
                <div className="min-w-0">
                  <h3 className="text-base font-bold truncate" style={{ color: 'var(--ink)' }}>
                    {m.name}
                  </h3>
                  <p className="text-xs truncate" style={{ color: 'var(--ink-muted)' }}>
                    {m.program} · {m.university}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <VerifiedBadge />
                <CorridorChip country={m.country} />
              </div>
              <p className="text-sm line-clamp-2" style={{ color: 'var(--ink-muted)' }}>
                {m.bio}
              </p>
              <div className="mt-auto pt-3 border-t flex items-center justify-between" style={{ borderColor: 'var(--line)' }}>
                <div>
                  <span className="block text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                    From
                  </span>
                  <span className="text-base font-extrabold ae-tnum" style={{ color: 'var(--ink)' }}>
                    PKR {m.pricePkr.toLocaleString()}
                  </span>
                </div>
                <StarRating rating={m.rating} count={m.reviewCount} />
              </div>
            </Link>
          ))}
        </div>

        {/* Country Corridor Highlights */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-4">
          {[
            {
              country: 'UK',
              title: 'United Kingdom Route',
              deadline: 'UCAS & Fall 2027 Intakes',
              summary: '1-year Master’s, CAS & 28-day UKVI bank statement rule, IHS £776/yr, and Graduate Route visa.',
            },
            {
              country: 'Canada',
              title: 'Canada Route',
              deadline: 'PAL & Study Permit Rules',
              summary: 'Research TA/RA funding, CAD $20,635 living funds requirement, co-op options, and PGWP pathways.',
            },
            {
              country: 'Australia',
              title: 'Australia Route',
              deadline: 'Subclass 500 & OSHC',
              summary: 'Group of Eight & ATN programs, AUD $29,710 financial capacity, Genuine Student statement & scholarships.',
            },
            {
              country: 'Germany',
              title: 'Germany Route',
              deadline: 'uni-assist & Blocked Account',
              summary: 'Zero-tuition public universities, €11,904/yr Sperrkonto rule, DAAD scholarships, and 18-month job-seeker visa.',
            },
          ].map((c, idx) => (
            <div key={c.country} className="ae-card ae-card-hover ae-fade-up p-5 flex flex-col gap-3" style={{ animationDelay: `${idx * 60}ms` }}>
              <div className="flex items-center justify-between gap-2">
                <CorridorChip country={c.country} />
                <span className="text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
                  {c.deadline}
                </span>
              </div>
              <h3 className="text-lg font-bold" style={{ color: 'var(--ink)' }}>
                {c.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                {c.summary}
              </p>
              <Link to="/app/guides" className="text-xs font-bold inline-flex items-center gap-1.5 mt-auto pt-2" style={{ color: 'var(--ocean)' }}>
                View verified {c.country} checklist <FontAwesomeIcon icon={faArrowRight} />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t py-8" style={{ background: 'var(--surface-raised)', borderColor: 'var(--line)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          <BrandMark />
          <div className="flex flex-wrap gap-6 text-sm" style={{ color: 'var(--ink-muted)' }}>
            <Link to="/app/assistant">AI Counselor</Link>
            <Link to="/app/recommender">Recommender</Link>
            <Link to="/app/mentors">Mentors</Link>
            <Link to="/app/guides">Country Guides</Link>
            <Link to="/app/admin">Admin Console</Link>
          </div>
          <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            © 2026 Abroad Ease. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
