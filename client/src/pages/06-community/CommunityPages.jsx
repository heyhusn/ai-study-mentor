import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faThumbsUp, faPlus, faArrowUpRightFromSquare, faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { Badge, CorridorChip, VerifiedBadge } from '../../components/ui/Primitives';

export function Community() {
  const { data, refresh, showToast } = useApp();
  const posts = data?.communityPosts || [];
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [country, setCountry] = useState('UK');

  const submitPost = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    await api.createPost({ title: title.trim(), body: body.trim(), country });
    setTitle('');
    setBody('');
    await refresh();
    showToast('Community post published!');
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        {posts.map((p) => (
          <article key={p.id} className="ae-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <strong className="text-sm">{p.author}</strong>
                <Badge tone="ocean">{p.badge}</Badge>
              </div>
              <CorridorChip country={p.country} />
            </div>
            <h3 className="text-base font-extrabold">{p.title}</h3>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-muted)' }}>{p.body}</p>
            <div className="flex items-center gap-4 pt-2 text-xs">
              <button
                type="button"
                onClick={async () => {
                  await api.likePost(p.id);
                  await refresh();
                }}
                className="inline-flex items-center gap-1.5 font-bold cursor-pointer"
                style={{ color: 'var(--ocean)' }}
              >
                <FontAwesomeIcon icon={faThumbsUp} /> {p.likes} Helpful
              </button>
              <span style={{ color: 'var(--ink-muted)' }}>{p.time}</span>
            </div>
          </article>
        ))}
      </div>

      <aside className="lg:col-span-4 ae-card p-5 space-y-3">
        <h3 className="text-sm font-extrabold">Share Experience or Question</h3>
        <form onSubmit={submitPost} className="space-y-3">
          <select value={country} onChange={(e) => setCountry(e.target.value)} className="w-full rounded-xl border px-3 py-2 text-xs" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}>
            <option value="UK">UK</option>
            <option value="Canada">Canada</option>
            <option value="Australia">Australia</option>
            <option value="Germany">Germany</option>
          </select>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Post headline..." className="w-full rounded-xl border px-3 py-2 text-sm" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }} />
          <textarea required rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Share verified timelines, tips, or questions..." className="w-full rounded-xl border p-3 text-sm" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }} />
          <button type="submit" className="ae-cta-gold w-full rounded-xl py-2.5 text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5">
            <FontAwesomeIcon icon={faPlus} /> Publish Post
          </button>
        </form>
      </aside>
    </div>
  );
}

export function Admits() {
  const { data } = useApp();
  const admits = data?.admits || [];

  return (
    <div className="ae-card overflow-hidden">
      <div className="p-5 border-b flex items-center justify-between" style={{ borderColor: 'var(--line)' }}>
        <div>
          <h2 className="text-lg font-extrabold">Verified Admits &amp; Decision Log</h2>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>Real benchmark profiles from Pakistani applicants.</p>
        </div>
        <VerifiedBadge />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b text-xs uppercase" style={{ borderColor: 'var(--line)', background: 'var(--surface-sunken)', color: 'var(--ink-muted)' }}>
              <th className="p-3.5">Student</th>
              <th className="p-3.5">Route</th>
              <th className="p-3.5">University &amp; Program</th>
              <th className="p-3.5">CGPA / IELTS</th>
              <th className="p-3.5">Outcome</th>
            </tr>
          </thead>
          <tbody>
            {admits.map((a) => (
              <tr key={a.id} className="border-b" style={{ borderColor: 'var(--line)' }}>
                <td className="p-3.5 font-bold">{a.student} <span className="text-xs font-normal block" style={{ color: 'var(--ink-muted)' }}>{a.city}</span></td>
                <td className="p-3.5"><CorridorChip country={a.country} /></td>
                <td className="p-3.5"><strong>{a.university}</strong><span className="text-xs block" style={{ color: 'var(--ink-muted)' }}>{a.program}</span></td>
                <td className="p-3.5 ae-tnum">{a.cgpa} · IELTS {a.ielts}</td>
                <td className="p-3.5"><Badge tone="verified">{a.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function Guides() {
  const { data } = useApp();
  const facts = data?.factCards || [];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold">Official Country Guides &amp; Verified Fact Cards</h2>
        <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>
          Every rule links to the official government or HEC portal with a last-verified date and hash-diff monitor status.
        </p>
      </div>
      <div className="grid md:grid-cols-2 gap-5">
        {facts.map((f) => (
          <div key={f.id} className="ae-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <CorridorChip country={f.country} />
              <Badge tone={f.status === 'verified' ? 'verified' : 'warning'} icon={faShieldHalved}>
                {f.status === 'verified' ? `Verified ${f.lastVerified}` : 'Update Flagged'}
              </Badge>
            </div>
            <h3 className="text-base font-extrabold">{f.topic}</h3>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-muted)' }}>{f.summary}</p>
            <div className="flex items-center justify-between pt-2 border-t text-xs" style={{ borderColor: 'var(--line)' }}>
              <span style={{ color: 'var(--ink-muted)' }}>Verifier: {f.verifier}</span>
              <a href={f.sourceUrl} target="_blank" rel="noreferrer" className="font-bold inline-flex items-center gap-1" style={{ color: 'var(--ocean)' }}>
                {f.sourceName} <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
