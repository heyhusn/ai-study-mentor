import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSearch,
  faShieldHalved,
  faClock,
  faCircleCheck,
  faCreditCard,
  faArrowRight,
  faVideo,
} from '@fortawesome/free-solid-svg-icons';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { Badge, CorridorChip, CountryFlag, EscrowBadge, StarRating, VerifiedBadge } from '../../components/ui/Primitives';
import { GigCard, MentorAvatar } from '../../components/ui/GigCard';

const COUNTRIES = ['All', 'UK', 'Canada', 'Australia', 'Germany'];

function FilterChip({ active, onClick, children, size = 'md' }) {
  const pad = size === 'sm' ? 'px-3 py-1' : 'px-3 py-2 lg:py-1';
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 inline-flex items-center gap-1.5 rounded-full ${pad} text-xs font-bold border cursor-pointer`}
      style={{
        background: active ? 'var(--brand)' : 'var(--surface-raised)',
        color: active ? '#fff' : 'var(--ink)',
        borderColor: active ? 'var(--brand)' : 'var(--line)',
      }}
    >
      {children}
    </button>
  );
}

export function FindMentors() {
  const { data } = useApp();
  const [country, setCountry] = useState('All');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [maxPrice, setMaxPrice] = useState(null);

  // Every gig a mentor has published, paired with the mentor who offers it.
  const allGigs = (data?.mentors || []).flatMap((mentor) => (mentor.services || []).map((gig) => ({ gig, mentor })));
  const categories = ['All', ...new Set(allGigs.map(({ gig }) => gig.category).filter(Boolean))];
  const priceCeiling = Math.max(6000, Math.ceil(Math.max(0, ...allGigs.map(({ gig }) => gig.pricePkr)) / 500) * 500);
  const priceLimit = maxPrice ?? priceCeiling;

  const q = search.trim().toLowerCase();
  const gigs = allGigs.filter(({ gig, mentor }) => {
    if (country !== 'All' && mentor.country !== country) return false;
    if (category !== 'All' && gig.category !== category) return false;
    if (gig.pricePkr > Number(priceLimit)) return false;
    if (!q) return true;
    return [gig.title, gig.description, gig.category, mentor.name, mentor.university, mentor.program, mentor.city]
      .filter(Boolean)
      .some((text) => text.toLowerCase().includes(q));
  });
  const mentorCount = new Set(gigs.map(({ mentor }) => mentor.id)).size;

  const resetFilters = () => {
    setCountry('All');
    setCategory('All');
    setSearch('');
    setMaxPrice(null);
  };

  return (
    <div className="grid lg:grid-cols-12 gap-5 lg:gap-6 items-start min-w-0">
      {/* Filters Sidebar */}
      <aside className="hidden lg:block lg:col-span-3 ae-card p-5 space-y-5">
        <h2 className="text-sm font-extrabold">Filter Verified Mentors</h2>
        <div className="space-y-2">
          <span className="text-xs font-bold block">Destination</span>
          <div className="flex flex-wrap gap-1.5">
            {COUNTRIES.map((c) => (
              <FilterChip key={c} active={country === c} onClick={() => setCountry(c)} size="sm">
                {c !== 'All' && <CountryFlag country={c} size={14} />}
                <span>{c}</span>
              </FilterChip>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold block">Gig category</span>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <FilterChip key={c} active={category === c} onClick={() => setCategory(c)} size="sm">
                <span>{c}</span>
              </FilterChip>
            ))}
          </div>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-bold">Max gig price: PKR {Number(priceLimit).toLocaleString()}</span>
          <input
            type="range"
            min="2500"
            max={priceCeiling}
            step="500"
            value={priceLimit}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-[var(--brand)]"
          />
        </label>

        <div className="rounded-xl p-3 text-xs space-y-1" style={{ background: 'var(--ocean-soft)', color: 'var(--ocean-ink)' }}>
          <div className="font-bold flex items-center gap-1.5">
            <FontAwesomeIcon icon={faShieldHalved} /> Escrow Protection
          </div>
          <p>Every booking runs through our sandbox escrow ledger. Mentors are paid only after you confirm completion.</p>
        </div>
      </aside>

      {/* Main Gig Grid */}
      <div className="lg:col-span-9 space-y-4 min-w-0">
        <div className="ae-card p-3 flex items-center gap-2 sm:gap-3 min-w-0 overflow-hidden">
          <FontAwesomeIcon icon={faSearch} className="ms-2" style={{ color: 'var(--ink-muted)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search gigs, mentors or universities"
            aria-label="Search gigs, mentors or universities"
            className="min-w-0 w-full flex-1 bg-transparent text-sm outline-none"
          />
          <span className="hidden sm:inline text-xs font-bold px-2 whitespace-nowrap" style={{ color: 'var(--ink-muted)' }}>
            {gigs.length} {gigs.length === 1 ? 'gig' : 'gigs'} · {mentorCount} {mentorCount === 1 ? 'mentor' : 'mentors'}
          </span>
        </div>

        {/* Phone filters: two swipeable chip rows, contained so the page never moves sideways */}
        <div className="lg:hidden space-y-2 min-w-0">
          <div className="flex gap-2 overflow-x-auto pb-1 ae-mentor-filters">
            {COUNTRIES.map((c) => (
              <FilterChip key={c} active={country === c} onClick={() => setCountry(c)}>
                {c !== 'All' && <CountryFlag country={c} size={14} />}
                <span>{c}</span>
              </FilterChip>
            ))}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 ae-mentor-filters">
            {categories.map((c) => (
              <FilterChip key={c} active={category === c} onClick={() => setCategory(c)}>
                <span>{c}</span>
              </FilterChip>
            ))}
          </div>
        </div>

        {gigs.length === 0 ? (
          <div className="ae-card p-8 text-center space-y-3">
            <p className="text-sm font-bold">No gigs match these filters yet.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="ae-cta-gold rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
            >
              Show all gigs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 min-w-0">
            {gigs.map(({ gig, mentor }) => (
              <GigCard key={gig.id} gig={gig} mentor={mentor} to={`/app/mentors/${mentor.id}?gig=${gig.id}`} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function GigGallery({ images, alt }) {
  const photos = images?.length ? images : ['/images/gigs/default-1.jpg'];
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="relative overflow-hidden" style={{ aspectRatio: '16 / 10', background: 'var(--surface-sunken)' }}>
        <img src={photos[active] || photos[0]} alt={alt} className="h-full w-full object-cover" />
      </div>
      {photos.length > 1 && (
        <div className="flex gap-2 overflow-x-auto p-3 ae-mentor-filters" style={{ borderBottom: '1px solid var(--line)' }}>
          {photos.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === active}
              className="ae-no-hover shrink-0 overflow-hidden rounded-lg border-2 cursor-pointer"
              style={{ width: 72, height: 54, borderColor: i === active ? 'var(--ocean)' : 'transparent', opacity: i === active ? 1 : 0.7 }}
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function MentorProfile() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { data } = useApp();
  const mentor = data?.mentors?.find((m) => m.id === id) || data?.mentors?.[0];
  const requestedGig = params.get('gig');
  const [selectedService, setSelectedService] = useState(
    mentor?.services?.some((s) => s.id === requestedGig) ? requestedGig : mentor?.services?.[0]?.id || ''
  );
  const [selectedSlot, setSelectedSlot] = useState(mentor?.slots?.[0]?.id || '');

  if (!mentor) return null;

  const activeService = mentor.services.find((s) => s.id === selectedService) || mentor.services[0];
  const activeSlot = mentor.slots.find((s) => s.id === selectedSlot) || mentor.slots[0];

  const goCheckout = () => {
    navigate(
      `/app/checkout?mentorId=${mentor.id}&serviceId=${activeService.id}&slot=${encodeURIComponent(
        `${activeSlot.day} · ${activeSlot.pkt}`
      )}`
    );
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-5 min-w-0">
        <div className="ae-card overflow-hidden">
          <GigGallery key={activeService.id} images={activeService.images} alt={activeService.title} />
          <div className="p-5 sm:p-6 space-y-2">
            {activeService.category && <Badge tone="neutral">{activeService.category}</Badge>}
            <h2 className="text-lg sm:text-xl font-extrabold leading-snug">{activeService.title}</h2>
            {activeService.description && (
              <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-muted)' }}>{activeService.description}</p>
            )}
          </div>
        </div>

        <div className="ae-card p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <MentorAvatar mentor={mentor} size={80} className="border" />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold">{mentor.name}</h2>
                <VerifiedBadge />
              </div>
              <p className="text-sm font-semibold" style={{ color: 'var(--ink-muted)' }}>
                {mentor.program} · {mentor.university} ({mentor.city})
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <CorridorChip country={mentor.country} />
                <StarRating rating={mentor.rating} count={mentor.reviewCount} />
                <span className="text-xs font-semibold inline-flex items-center gap-1" style={{ color: 'var(--ink-muted)' }}>
                  <FontAwesomeIcon icon={faClock} /> Replies {mentor.responseTime}
                </span>
              </div>
            </div>
          </div>

          <p className="text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>{mentor.bio}</p>

          <div className="rounded-xl p-4 text-xs space-y-1" style={{ background: 'var(--surface)' }}>
            <strong className="block">OCR Verification Proof</strong>
            <span style={{ color: 'var(--ink-muted)' }}>
              Enrolment document &amp; university ID extracted via Tesseract OCR and verified by Abroad Ease Admin Team. Origin city: {mentor.fromCity}. Languages: {mentor.languages.join(', ')}.
            </span>
          </div>
        </div>

        <div className="ae-card p-6 space-y-3">
          <h3 className="text-base font-extrabold">1. Choose Service</h3>
          <div className="space-y-2.5">
            {mentor.services.map((srv) => (
              <label
                key={srv.id}
                onClick={() => setSelectedService(srv.id)}
                className="flex items-center justify-between gap-3 rounded-xl border p-3.5 cursor-pointer"
                style={{
                  borderColor: activeService.id === srv.id ? 'var(--ocean)' : 'var(--line)',
                  background: activeService.id === srv.id ? 'var(--ocean-soft)' : 'var(--surface)',
                }}
              >
                <div>
                  <div className="text-sm font-bold">{srv.title}</div>
                  <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>{srv.duration}</div>
                </div>
                <div className="text-sm font-extrabold ae-tnum">PKR {srv.pricePkr.toLocaleString()}</div>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Right Booking & Time-Zone Card */}
      <aside className="lg:col-span-5 ae-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold">2. Pick Time Slot</h3>
          <EscrowBadge />
        </div>
        <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
          Times shown in Pakistan Standard Time (PKT) and mentor’s local timezone.
        </p>

        <div className="space-y-2.5">
          {mentor.slots.map((sl) => (
            <button
              type="button"
              key={sl.id}
              onClick={() => setSelectedSlot(sl.id)}
              className="w-full text-left rounded-xl border p-3.5 cursor-pointer flex items-center justify-between"
              style={{
                borderColor: activeSlot.id === sl.id ? 'var(--ocean)' : 'var(--line)',
                background: activeSlot.id === sl.id ? 'var(--ocean-soft)' : 'var(--surface)',
              }}
            >
              <div>
                <div className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>{sl.day}</div>
                <div className="text-sm font-extrabold ae-tnum">{sl.pkt}</div>
              </div>
              <div className="text-xs font-semibold ae-tnum" style={{ color: 'var(--ink-muted)' }}>
                {sl.local}
              </div>
            </button>
          ))}
        </div>

        <div className="pt-3 border-t space-y-2 text-sm" style={{ borderColor: 'var(--line)' }}>
          <div className="flex justify-between">
            <span style={{ color: 'var(--ink-muted)' }}>Session fee</span>
            <span className="font-bold ae-tnum">PKR {activeService.pricePkr.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-xs" style={{ color: 'var(--ink-muted)' }}>
            <span>Included escrow protection (12% fee inside)</span>
            <span>PKR 0 extra</span>
          </div>
        </div>

        <button type="button" onClick={goCheckout} className="ae-cta-gold w-full rounded-xl py-3 text-sm font-bold cursor-pointer">
          Continue to Sandbox Escrow Checkout
        </button>
      </aside>
    </div>
  );
}

export function Checkout() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { data, refresh, showToast } = useApp();
  const mentorId = params.get('mentorId') || 'men-ayesha';
  const serviceId = params.get('serviceId') || 'srv-1';
  const slot = params.get('slot') || 'Sat 21 Dec · 16:00 PKT';

  const mentor = data?.mentors?.find((m) => m.id === mentorId) || data?.mentors?.[0];
  const service = mentor?.services?.find((s) => s.id === serviceId) || mentor?.services?.[0];
  const [method, setMethod] = useState('Safepay Sandbox (Card •••• 4242)');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!mentor || !service) return null;

  const handlePay = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const booking = await api.createBooking({
        mentorId: mentor.id,
        serviceId: service.id,
        slotLabel: slot,
        paymentMethod: method,
        notes,
      });
      await refresh();
      showToast(`Escrow funded (${booking.escrowRef})!`);
      navigate(`/app/booked/${booking.id}`);
    } catch (err) {
      showToast(err.message, 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <form onSubmit={handlePay} className="lg:col-span-7 ae-card p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold">Sandbox Escrow Checkout</h2>
          <Badge tone="gold" icon={faShieldHalved}>Sandbox Mode</Badge>
        </div>

        <div className="space-y-2.5">
          <span className="text-xs font-bold block">Select Payment Method (Gateway Sandbox)</span>
          {[
            'Safepay Sandbox (Card •••• 4242)',
            'Safepay Sandbox (JazzCash Mobile Wallet)',
            'Safepay Sandbox (Easypaisa)',
            'Stripe Test Mode (International Card)',
          ].map((m) => (
            <label
              key={m}
              className="flex items-center gap-3 rounded-xl border p-3.5 cursor-pointer text-sm font-semibold"
              style={{
                borderColor: method === m ? 'var(--ocean)' : 'var(--line)',
                background: method === m ? 'var(--ocean-soft)' : 'var(--surface)',
              }}
            >
              <input type="radio" name="method" checked={method === m} onChange={() => setMethod(m)} className="accent-[var(--brand)]" />
              <FontAwesomeIcon icon={faCreditCard} style={{ color: 'var(--ocean)' }} />
              <span>{m}</span>
            </label>
          ))}
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-bold">Topics for your mentor (optional)</span>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Share your CGPA, target intake, or specific questions..."
            className="w-full rounded-xl border p-3 text-sm"
            style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
          />
        </label>

        <button type="submit" disabled={submitting} className="ae-cta-gold w-full rounded-xl py-3.5 text-sm font-bold cursor-pointer">
          {submitting ? 'Authorizing Escrow Hold...' : `Authorize PKR ${service.pricePkr.toLocaleString()} into Escrow`}
        </button>
      </form>

      <aside className="lg:col-span-5 ae-card p-6 space-y-4">
        <h3 className="text-base font-extrabold">Escrow Summary</h3>
        <div className="text-sm space-y-1">
          <div className="font-bold">{mentor.name}</div>
          <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>{mentor.university}</div>
          <div className="text-xs font-semibold pt-1">{service.title}</div>
          <div className="text-xs" style={{ color: 'var(--ocean)' }}>{slot}</div>
        </div>
        <div className="border-t pt-3 space-y-2 text-sm" style={{ borderColor: 'var(--line)' }}>
          <div className="flex justify-between">
            <span>Mentor payout (88%)</span>
            <span className="ae-tnum font-semibold">PKR {Math.round(service.pricePkr * 0.88).toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span>Platform escrow &amp; ops (12%)</span>
            <span className="ae-tnum font-semibold">PKR {Math.round(service.pricePkr * 0.12).toLocaleString()}</span>
          </div>
          <div className="flex justify-between font-extrabold text-base border-t pt-2" style={{ borderColor: 'var(--line)' }}>
            <span>Total Held in Escrow</span>
            <span className="ae-tnum">PKR {service.pricePkr.toLocaleString()}</span>
          </div>
        </div>
        <div className="rounded-xl p-3 text-xs" style={{ background: 'var(--success-soft)', color: 'var(--success-ink)' }}>
          Double-entry ledger credits <strong>Escrow_Hold_Liability</strong> until you confirm session completion. Full refund if mentor does not show up.
        </div>
      </aside>
    </div>
  );
}

export function Booked() {
  const { bookingId } = useParams();
  const { data } = useApp();
  const booking = data?.bookings?.find((b) => b.id === bookingId) || data?.bookings?.[0];

  if (!booking) return null;

  return (
    <div className="max-w-2xl mx-auto ae-card p-8 text-center space-y-5 ae-enter">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full text-2xl" style={{ background: 'var(--success-soft)', color: 'var(--success-ink)' }}>
        <FontAwesomeIcon icon={faCircleCheck} />
      </div>
      <div>
        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ocean)' }}>
          Escrow Funded · {booking.escrowRef}
        </span>
        <h2 className="text-2xl font-extrabold mt-1">Booking Confirmed with {booking.mentorName}</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--ink-muted)' }}>
          {booking.serviceTitle} · {booking.slotLabel}
        </p>
      </div>
      <div className="rounded-xl border p-4 text-left text-xs space-y-1.5" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}>
        <div className="flex justify-between"><span>Booking ID</span><strong className="ae-tnum">{booking.id}</strong></div>
        <div className="flex justify-between"><span>Payment Method</span><strong>{booking.paymentMethod}</strong></div>
        <div className="flex justify-between"><span>Escrow State</span><Badge tone="gold">{booking.state.toUpperCase()}</Badge></div>
        <div className="flex justify-between"><span>Amount Held</span><strong className="ae-tnum">PKR {booking.amountPkr.toLocaleString()}</strong></div>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to={`/app/room/${booking.id}`} className="ae-cta-gold rounded-xl px-5 py-2.5 text-sm font-bold inline-flex items-center gap-2 no-underline">
          <FontAwesomeIcon icon={faVideo} /> Open Video Lobby
        </Link>
        <Link to="/app/bookings" className="rounded-xl border px-5 py-2.5 text-sm font-bold no-underline" style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}>
          View My Bookings
        </Link>
      </div>
    </div>
  );
}
