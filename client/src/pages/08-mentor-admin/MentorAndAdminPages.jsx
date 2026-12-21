import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUserTie,
  faWallet,
  faCheckCircle,
  faXmarkCircle,
  faShieldHalved,
  faRobot,
  faScaleBalanced,
  faRotate,
} from '@fortawesome/free-solid-svg-icons';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { Link } from 'react-router-dom';
import { MentorAvatar } from '../../components/ui/GigCard';
import { Badge, CorridorChip, VerifiedBadge } from '../../components/ui/Primitives';

export function MentorDash() {
  const { data, refresh, showToast } = useApp();
  const bookings = data?.bookings || [];
  const me = data?.mentors?.find((m) => m.id === data?.currentMentorId);

  const completeSession = async (id) => {
    await api.transitionBooking(id, 'completed');
    await refresh();
    showToast('Session marked completed — awaiting student confirmation for escrow release.');
  };

  return (
    <div className="space-y-6">
      <div className="ae-card ae-banner-gradient p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          {me && <MentorAvatar mentor={me} size={56} className="border-2 border-white/40" />}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg sm:text-xl font-extrabold text-white">Hi {me?.name}</h2>
              <VerifiedBadge />
            </div>
            <p className="text-xs text-slate-200 mt-0.5">{me?.program} · {me?.university} · OCR Verified</p>
          </div>
        </div>
        <div className="sm:text-right space-y-2">
          <Link to="/app/mentor-gigs" className="ae-cta-gold inline-flex rounded-xl px-3.5 py-2 text-xs font-bold no-underline">
            Manage my gigs
          </Link>
          <span className="text-xs text-slate-300 block">Pending Escrow Earnings</span>
          <span className="text-2xl font-extrabold ae-tnum text-white">
            PKR {bookings.filter((b) => b.state === 'funded').reduce((s, b) => s + b.mentorNetPkr, 0).toLocaleString()}
          </span>
        </div>
      </div>

      <div className="ae-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <FontAwesomeIcon icon={faUserTie} style={{ color: 'var(--ocean)' }} />
          <h3 className="text-base font-extrabold">Upcoming &amp; Past Sessions</h3>
        </div>
        <div className="space-y-3">
          {bookings.map((b) => (
            <div key={b.id} className="rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}>
              <div>
                <div className="flex items-center gap-2">
                  <strong className="text-sm">{b.studentName}</strong>
                  <Badge tone={b.state === 'released' ? 'verified' : 'gold'}>{b.state.toUpperCase()}</Badge>
                </div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>{b.serviceTitle} · {b.slotLabel}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-extrabold ae-tnum">Net PKR {b.mentorNetPkr.toLocaleString()}</span>
                {b.state === 'funded' && (
                  <button type="button" onClick={() => completeSession(b.id)} className="ae-cta-gold rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer">
                    Mark Completed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MentorPayouts() {
  const { data } = useApp();
  const released = (data?.bookings || []).filter((b) => b.state === 'released');

  return (
    <div className="ae-card p-6 space-y-4">
      <div className="flex items-center gap-2">
        <FontAwesomeIcon icon={faWallet} style={{ color: 'var(--ocean)' }} />
        <h2 className="text-lg font-extrabold">Mentor Escrow Payout Statements</h2>
      </div>
      <div className="space-y-3">
        {released.map((b) => (
          <div key={b.id} className="rounded-xl border p-4 flex items-center justify-between" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}>
            <div>
              <div className="text-sm font-bold">{b.id} · {b.studentName}</div>
              <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>Gross PKR {b.amountPkr.toLocaleString()} minus 12% platform fee</div>
            </div>
            <div className="text-right">
              <div className="text-base font-extrabold ae-tnum" style={{ color: 'var(--success-ink)' }}>+PKR {b.mentorNetPkr.toLocaleString()}</div>
              <Badge tone="verified">Released</Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminConsole() {
  const { data, refresh, showToast } = useApp();
  const [tab, setTab] = useState('verification');
  const metrics = data?.aiMetrics || {};
  const apps = data?.adminQueue?.mentorApplications || [];
  const facts = data?.factCards || [];
  const disputes = data?.adminQueue?.disputes || [];
  const reported = data?.adminQueue?.reportedAnswers || [];

  const handleMentorDecision = async (appId, decision) => {
    await api.decideMentorApp(appId, decision);
    await refresh();
    showToast(`Mentor application ${decision === 'approve' ? 'approved' : 'rejected'}.`);
  };

  const handleVerifyFact = async (factId) => {
    await api.verifyFactCard(factId);
    await refresh();
    showToast('Official fact card re-verified & date stamped!');
  };

  const handleResolveDispute = async (id, resolution) => {
    await api.resolveDispute(id, resolution);
    await refresh();
    showToast(`Dispute ${id} resolved (${resolution}).`);
  };

  return (
    <div className="space-y-6">
      {/* KPI Banner */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'RAG Faithfulness', value: metrics.faithfulnessScore || 0.91, sub: 'Target ≥ 0.85 (RAGAS)', icon: faRobot },
          { label: 'Token Cost Savings', value: `${metrics.estimatedTokenSavingsPct || 43.6}%`, sub: 'Semantic Cache + Cascade', icon: faRotate },
          { label: 'Hallucinations Blocked', value: metrics.hallucinationsBlocked || 19, sub: 'Numeric + Policy Guard', icon: faShieldHalved },
          { label: 'Pending Disputes', value: disputes.filter((d) => d.status === 'open').length, sub: 'Escrow Arbitration Queue', icon: faScaleBalanced },
        ].map((k) => (
          <div key={k.label} className="ae-card p-4 space-y-1">
            <div className="flex items-center justify-between text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
              <span>{k.label}</span>
              <FontAwesomeIcon icon={k.icon} style={{ color: 'var(--ocean)' }} />
            </div>
            <div className="text-2xl font-extrabold ae-tnum">{k.value}</div>
            <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Console Tabs */}
      <div className="flex flex-wrap gap-2 border-b pb-3" style={{ borderColor: 'var(--line)' }}>
        {[
          { id: 'verification', label: `Mentor OCR Queue (${apps.filter((a) => a.status === 'pending').length})` },
          { id: 'facts', label: (() => { const n = facts.filter((f) => f.changeDetected).length; return `Fact Cards & Hash Monitor (${n} ${n === 1 ? 'alert' : 'alerts'})`; })() },
          { id: 'disputes', label: `Escrow Disputes (${disputes.filter((d) => d.status === 'open').length})` },
          { id: 'reports', label: `Reported AI Answers (${reported.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className="rounded-xl px-4 py-2 text-xs font-bold cursor-pointer border"
            style={{
              background: tab === t.id ? 'var(--brand)' : 'var(--surface-raised)',
              color: tab === t.id ? '#fff' : 'var(--ink)',
              borderColor: tab === t.id ? 'var(--brand)' : 'var(--line)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'verification' && (
        <div className="space-y-3">
          {apps.map((a) => (
            <div key={a.id} className="ae-card p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                {a.avatarUrl ? (
                  <img
                    src={a.avatarUrl}
                    alt={a.name}
                    className="h-12 w-12 shrink-0 aspect-square rounded-full object-cover border"
                    style={{ borderColor: 'var(--line)' }}
                  />
                ) : (
                  <span
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-xs font-bold text-white"
                    style={{ background: 'var(--brand)' }}
                  >
                    {a.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                  </span>
                )}
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-base">{a.name}</strong>
                    <CorridorChip country={a.country} />
                    <Badge tone={a.status === 'approved' ? 'verified' : a.status === 'rejected' ? 'danger' : 'warning'}>
                      {a.status.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="text-xs font-semibold">{a.university} · Submitted {a.submitted}</div>
                  <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>{a.docStatus}</div>
                </div>
              </div>
              {a.status === 'pending' && (
                <div className="flex gap-2">
                  <button type="button" onClick={() => handleMentorDecision(a.id, 'approve')} className="ae-cta-gold rounded-lg px-3.5 py-2 text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
                    <FontAwesomeIcon icon={faCheckCircle} /> Approve
                  </button>
                  <button type="button" onClick={() => handleMentorDecision(a.id, 'reject')} className="rounded-lg border px-3.5 py-2 text-xs font-bold cursor-pointer inline-flex items-center gap-1.5" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                    <FontAwesomeIcon icon={faXmarkCircle} /> Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'facts' && (
        <div className="space-y-3">
          {facts.map((f) => (
            <div key={f.id} className="ae-card p-5 flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-2">
                  <CorridorChip country={f.country} />
                  <Badge tone={f.changeDetected ? 'warning' : 'verified'}>
                    {f.changeDetected ? 'Hash Diff Detected' : `Verified ${f.lastVerified}`}
                  </Badge>
                </div>
                <h4 className="text-sm font-extrabold">{f.topic}</h4>
                <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>{f.summary}</p>
                {f.changeSummary && (
                  <p className="text-xs font-semibold" style={{ color: 'var(--warning-ink)' }}>
                    Change Monitor: {f.changeSummary}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleVerifyFact(f.id)}
                className="ae-cta-gold rounded-lg px-3.5 py-2 text-xs font-bold cursor-pointer"
              >
                {f.changeDetected ? 'Approve & Re-Verify' : 'Re-Verify Today'}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'disputes' && (
        <div className="space-y-3">
          {disputes.map((d) => (
            <div key={d.id} className="ae-card p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <strong className="text-sm ae-tnum">{d.id} · Booking {d.bookingId}</strong>
                  <Badge tone={d.status === 'open' ? 'warning' : 'verified'}>{d.status.toUpperCase()}</Badge>
                </div>
                <div className="text-xs">{d.student} vs. {d.mentor} · Amount: PKR {d.amountPkr.toLocaleString()}</div>
                <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>{d.reason}</div>
              </div>
              {d.status === 'open' && (
                <div className="flex gap-2">
                  <button type="button" onClick={() => handleResolveDispute(d.id, 'refund')} className="rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                    Refund Student
                  </button>
                  <button type="button" onClick={() => handleResolveDispute(d.id, 'release')} className="ae-cta-gold rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer">
                    Release to Mentor
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-3">
          {reported.map((r) => (
            <div key={r.id} className="ae-card p-4 space-y-1">
              <div className="flex items-center justify-between">
                <strong className="text-sm">{r.query}</strong>
                <Badge tone="warning">{r.status}</Badge>
              </div>
              <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>Reason: {r.reason} · Reported by {r.reportedBy}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
