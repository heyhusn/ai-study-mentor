import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCompass, faCheckCircle, faArrowUpRightFromSquare, faSliders } from '@fortawesome/free-solid-svg-icons';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { Badge, CorridorChip, CountryFlag } from '../../components/ui/Primitives';

export function Recommender() {
  const { data } = useApp();
  const profile = data?.studentProfile;
  const [cgpa, setCgpa] = useState(profile?.cgpa || 3.45);
  const [ielts, setIelts] = useState(profile?.ielts || 7.0);
  const [budget, setBudget] = useState(profile?.budgetPkrLakhs || 95);
  const [destination, setDestination] = useState('All');
  const [weights, setWeights] = useState({ academic: 35, budget: 25, english: 20, ranking: 20 });
  const [results, setResults] = useState([]);
  const [compareIds, setCompareIds] = useState([]);

  useEffect(() => {
    api
      .recommend({ cgpa: Number(cgpa), ielts: Number(ielts), budgetPkrLakhs: Number(budget), destination, weights })
      .then((res) => setResults(res.recommendations || []))
      .catch(() => {});
  }, [cgpa, ielts, budget, destination, weights]);

  const tierBadge = (tier) => {
    if (tier === 'Safe') return <Badge tone="verified">Safe Match</Badge>;
    if (tier === 'Target') return <Badge tone="ocean">Target Match</Badge>;
    if (tier === 'Reach') return <Badge tone="gold">Reach Match</Badge>;
    return <Badge tone="danger">Below Cutoff</Badge>;
  };

  const toggleCompare = (id) => {
    setCompareIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev));
  };

  const compared = results.filter((r) => compareIds.includes(r.id));

  return (
    <div className="space-y-6">
      {/* Controls Panel */}
      <div className="ae-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FontAwesomeIcon icon={faCompass} style={{ color: 'var(--ocean)' }} />
            <h2 className="text-base font-extrabold">Rule + Weighted MCDM University Recommender</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['All', 'UK', 'Canada', 'Australia', 'Germany'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setDestination(c)}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold cursor-pointer border"
                style={{
                  background: destination === c ? 'var(--brand)' : 'var(--surface)',
                  color: destination === c ? '#fff' : 'var(--ink)',
                  borderColor: destination === c ? 'var(--brand)' : 'var(--line)',
                }}
              >
                {c !== 'All' && <CountryFlag country={c} size={14} />}
                <span>{c}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <label className="block space-y-1 text-xs">
            <span className="font-bold">Normalized CGPA (4.0 scale): {cgpa}</span>
            <input type="range" min="2.2" max="4.0" step="0.05" value={cgpa} onChange={(e) => setCgpa(e.target.value)} className="w-full accent-[var(--brand)]" />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-bold">IELTS Overall: {ielts}</span>
            <input type="range" min="5.5" max="8.5" step="0.5" value={ielts} onChange={(e) => setIelts(e.target.value)} className="w-full accent-[var(--brand)]" />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-bold">Annual Budget: PKR {budget} Lakhs</span>
            <input type="range" min="20" max="150" step="5" value={budget} onChange={(e) => setBudget(e.target.value)} className="w-full accent-[var(--brand)]" />
          </label>
        </div>

        {/* Transparent MCDM Weights */}
        <div className="pt-3 border-t flex flex-wrap items-center gap-4 text-xs" style={{ borderColor: 'var(--line)' }}>
          <span className="font-bold inline-flex items-center gap-1.5" style={{ color: 'var(--ink-muted)' }}>
            <FontAwesomeIcon icon={faSliders} /> Visible MCDM Weights:
          </span>
          {['academic', 'budget', 'english', 'ranking'].map((k) => (
            <label key={k} className="inline-flex items-center gap-1.5">
              <span className="capitalize font-semibold">{k}:</span>
              <input
                type="number"
                min="0"
                max="100"
                value={weights[k]}
                onChange={(e) => setWeights({ ...weights, [k]: Number(e.target.value) || 0 })}
                className="w-14 rounded-lg border px-2 py-1 text-xs ae-tnum"
                style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
              />
              <span>%</span>
            </label>
          ))}
        </div>
      </div>

      {/* Side-by-side comparison bar */}
      {compared.length > 0 && (
        <div className="ae-card p-5 space-y-3 border-2" style={{ borderColor: 'var(--ocean)' }}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold">Side-by-Side Program Comparison ({compared.length}/3)</h3>
            <button type="button" onClick={() => setCompareIds([])} className="text-xs font-bold cursor-pointer" style={{ color: 'var(--danger)' }}>
              Clear
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--line)', color: 'var(--ink-muted)' }}>
                  <th className="py-2">University</th>
                  <th className="py-2">Tuition / Year</th>
                  <th className="py-2">Min CGPA / IELTS</th>
                  <th className="py-2">Deadline</th>
                  <th className="py-2">MCDM Score</th>
                </tr>
              </thead>
              <tbody>
                {compared.map((u) => (
                  <tr key={u.id} className="border-b" style={{ borderColor: 'var(--line)' }}>
                    <td className="py-2 font-bold">{u.name}</td>
                    <td className="py-2 ae-tnum">PKR {u.tuitionAnnualPkrLakhs}L</td>
                    <td className="py-2 ae-tnum">{u.minCgpa} / {u.minIelts}</td>
                    <td className="py-2 ae-tnum">{u.deadline}</td>
                    <td className="py-2 font-extrabold">{u.mcdmScore}/100</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Results Grid */}
      <div className="grid md:grid-cols-2 gap-5">
        {results.map((u) => (
          <div key={u.id} className="ae-card p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  {tierBadge(u.tier)}
                  <CorridorChip country={u.country} />
                </div>
                <h3 className="text-base font-extrabold">{u.name}</h3>
                <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                  {u.program} · QS #{u.qsRank} · {u.city}
                </p>
              </div>
              <div className="text-right shrink-0 whitespace-nowrap">
                <span className="block text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
                  MCDM Fit
                </span>
                <span className="text-2xl font-extrabold ae-tnum" style={{ color: 'var(--ocean)' }}>
                  {u.mcdmScore}
                </span>
              </div>
            </div>

            <div className="rounded-xl p-3 space-y-1 text-xs" style={{ background: 'var(--surface)' }}>
              {u.evidence.map((ev, i) => (
                <div key={i} className="flex items-center gap-2">
                  <FontAwesomeIcon icon={faCheckCircle} className="text-[11px]" style={{ color: 'var(--success)' }} />
                  <span>{ev}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t text-xs" style={{ borderColor: 'var(--line)' }}>
              <span style={{ color: 'var(--ink-muted)' }}>
                Deadline: <strong style={{ color: 'var(--ink)' }}>{u.deadline}</strong> · Verified {u.lastVerified}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => toggleCompare(u.id)}
                  className="font-bold cursor-pointer"
                  style={{ color: compareIds.includes(u.id) ? 'var(--gold-ink)' : 'var(--ocean)' }}
                >
                  {compareIds.includes(u.id) ? '✓ Comparing' : '+ Compare'}
                </button>
                <a href={u.officialUrl} target="_blank" rel="noreferrer" className="font-bold inline-flex items-center gap-1" style={{ color: 'var(--ink)' }}>
                  Official <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="text-[10px]" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
