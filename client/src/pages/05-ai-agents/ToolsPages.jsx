import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faAward,
  faChalkboardUser,
  faHouseChimney,
  faLocationDot,
  faArrowUpRightFromSquare,
  faEnvelope,
} from '@fortawesome/free-solid-svg-icons';
import { useApp } from '../../context/AppContext';
import { Badge, CorridorChip, CountryFlag, VerifiedBadge } from '../../components/ui/Primitives';
import { HousingMap } from '../../components/ui/HousingMap';

export function Scholarships() {
  const { data } = useApp();
  const [country, setCountry] = useState('All');
  const list = (data?.scholarships || []).filter((s) => country === 'All' || s.country === country);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold">Verified Scholarship Finder</h2>
          <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>
            Official merit &amp; government awards for Pakistani applicants.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['All', 'UK', 'Canada', 'Australia', 'Germany'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCountry(c)}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border cursor-pointer"
              style={{
                background: country === c ? 'var(--brand)' : 'var(--surface-raised)',
                color: country === c ? '#fff' : 'var(--ink)',
                borderColor: 'var(--line)',
              }}
            >
              {c !== 'All' && <CountryFlag country={c} size={14} />}
              <span>{c}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {list.map((s) => (
          <div key={s.id} className="ae-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <CorridorChip country={s.country} />
              <Badge tone="gold" icon={faAward}>Min CGPA {s.minCgpa}</Badge>
            </div>
            <h3 className="text-base font-extrabold">{s.name}</h3>
            <p className="text-sm font-semibold" style={{ color: 'var(--ocean)' }}>{s.coverage}</p>
            <div className="flex items-center justify-between pt-2 border-t text-xs" style={{ borderColor: 'var(--line)', color: 'var(--ink-muted)' }}>
              <span>Deadline: <strong style={{ color: 'var(--ink)' }}>{s.deadline}</strong></span>
              <a href={s.url} target="_blank" rel="noreferrer" className="font-bold inline-flex items-center gap-1" style={{ color: 'var(--ocean)' }}>
                Official Page <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Professors() {
  const { data, showToast } = useApp();
  const professors = data?.professors || [];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold">Supervisor &amp; Research Lab Finder</h2>
        <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>
          Target research-track Master’s &amp; TA/RA funding across UK, Canada, Australia &amp; Germany.
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-5">
        {professors.map((p) => (
          <div key={p.id} className="ae-card p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <CorridorChip country={p.country} />
              <Badge tone="verified">Accepting 2027</Badge>
            </div>
            <div className="flex items-center gap-2.5">
              <FontAwesomeIcon icon={faChalkboardUser} style={{ color: 'var(--ocean)' }} />
              <h3 className="text-base font-extrabold">{p.name}</h3>
            </div>
            <p className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>{p.university} · {p.lab}</p>
            <p className="text-sm">{p.area}</p>
            <button
              type="button"
              onClick={() => showToast(`Copied research cold-email template for ${p.name}`)}
              className="mt-auto rounded-xl border py-2 text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-2"
              style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
            >
              <FontAwesomeIcon icon={faEnvelope} style={{ color: 'var(--ocean)' }} />
              Copy Cold-Email Template
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Housing() {
  const { data, showToast } = useApp();
  const [country, setCountry] = useState('All');
  const [maxDistance, setMaxDistance] = useState(3.0);
  const accommodations = (data?.accommodations || []).filter(
    (a) => (country === 'All' || a.country === country) && a.distanceKm <= Number(maxDistance)
  );
  const services = data?.localServices || [];

  return (
    <div className="space-y-6">
      <div className="ae-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FontAwesomeIcon icon={faHouseChimney} style={{ color: 'var(--ocean)' }} />
            <h2 className="text-lg font-extrabold">Geo-Aware Accommodation &amp; Local Services</h2>
          </div>
          <p className="text-xs mt-1" style={{ color: 'var(--ink-muted)' }}>
            Admin-verified student housing filtered by radius from selected university + official Pakistan test/attestation centres.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'UK', 'Canada', 'Australia', 'Germany'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCountry(c)}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border cursor-pointer"
              style={{
                background: country === c ? 'var(--brand)' : 'var(--surface)',
                color: country === c ? '#fff' : 'var(--ink)',
                borderColor: 'var(--line)',
              }}
            >
              {c !== 'All' && <CountryFlag country={c} size={14} />}
              <span>{c}</span>
            </button>
          ))}
          <label className="text-xs font-bold flex items-center gap-2">
            <span>Radius ≤ {maxDistance} km</span>
            <input type="range" min="0.8" max="5" step="0.2" value={maxDistance} onChange={(e) => setMaxDistance(e.target.value)} className="accent-[var(--brand)]" />
          </label>
        </div>
      </div>

      {/* Real Interactive OpenStreetMap (Leaflet) */}
      <div className="ae-card overflow-hidden grid lg:grid-cols-12">
        <div className="lg:col-span-5 p-5 border-b lg:border-b-0 lg:border-e space-y-3" style={{ borderColor: 'var(--line)' }}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold">Live OpenStreetMap · University Radius</h3>
            <span className="text-[11px] font-bold ae-tnum" style={{ color: 'var(--ink-muted)' }}>
              ≤ {maxDistance} km
            </span>
          </div>
          <HousingMap accommodations={accommodations} maxDistanceKm={Number(maxDistance)} />
          <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            Interactive OpenStreetMap powered by Leaflet. Click any navy pin to inspect rent, campus distance &amp; university name.
          </p>
        </div>

        <div className="lg:col-span-7 p-5 grid sm:grid-cols-2 gap-4">
          {accommodations.map((a) => (
            <div key={a.id} className="rounded-xl border p-4 flex flex-col gap-2" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}>
              <div className="flex items-center justify-between gap-2">
                <VerifiedBadge />
                <span className="text-xs font-bold ae-tnum" style={{ color: 'var(--ocean)' }}>{a.distanceKm} km from campus</span>
              </div>
              <h4 className="text-sm font-extrabold">{a.title}</h4>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>{a.nearUniversity} · {a.type}</p>
              <div className="text-base font-extrabold ae-tnum">{a.monthlyCostLabel}</div>
              <div className="flex flex-wrap gap-1 pt-1">
                {a.features.map((f) => <Badge key={f} tone="navy">{f}</Badge>)}
              </div>
              <button
                type="button"
                onClick={() => showToast(`Viewing inquiry sent for ${a.title}`)}
                className="mt-auto ae-cta-gold rounded-lg py-2 text-xs font-bold cursor-pointer"
              >
                Request Verified Inspection
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Pakistan Local Services Directory */}
      <div className="ae-card p-5 space-y-3">
        <h3 className="text-base font-extrabold">Verified Local Services in Pakistan (IELTS, HEC, Medical)</h3>
        <div className="grid md:grid-cols-3 gap-4">
          {services.map((s) => (
            <div key={s.id} className="rounded-xl border p-4 space-y-1.5" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}>
              <div className="flex items-center justify-between">
                <Badge tone="verified">{s.badge}</Badge>
                <span className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>{s.city}</span>
              </div>
              <div className="text-sm font-bold">{s.name}</div>
              <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>{s.note}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
