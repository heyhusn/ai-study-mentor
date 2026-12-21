import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faWandMagicSparkles,
  faPaperPlane,
  faShieldHalved,
  faArrowUpRightFromSquare,
  faListCheck,
  faFlag,
  faCheckCircle,
  faPlus,
  faBolt,
  faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { Badge, CorridorChip } from '../../components/ui/Primitives';

const INITIAL_MESSAGES = [
  {
    id: 'init-1',
    role: 'user',
    text: 'What are the verified UK Student Visa financial requirements and University of Leeds MSc fees?',
  },
  {
    id: 'init-2',
    role: 'assistant',
    text: 'For the **UK Student Route**, you must show 1st-year unpaid tuition plus **£1,136/month** (outside London) or **£1,483/month** (London) for up to 9 months, held for **28 consecutive days**.\n\nFor **University of Leeds** (MSc Data Science & Analytics): Annual tuition is **£29,750** (~PKR 105 Lakhs), minimum IELTS **6.5**, and deadline **2027-06-30**.',
    confidence: 'High',
    modelTier: 'cascade-fast (Gemini Flash / LiteLLM)',
    cacheHit: false,
    trace: [
      'Read your profile: Masters, UK, Computer Science, September 2027',
      'Hybrid retrieval (BM25 + Vector) + get_fee("uk-leeds") + get_visa_funds("UK")',
      'Hallucination guard passed: 100% figures matched verified DB',
    ],
    citations: [
      { title: 'GOV.UK Student Visa Money', url: 'https://www.gov.uk/student-visa/money', lastVerified: '2026-12-04', type: 'Official Source' },
      { title: 'University of Leeds Course Page', url: 'https://courses.leeds.ac.uk/g470/data-science-and-analytics-msc', lastVerified: '2026-12-03', type: 'Verified University KB' },
    ],
  },
];

const QUICK_PROMPTS = [
  'Leeds MSc tuition fees aur deadline kab hai?',
  'Germany TU Berlin fees & blocked account kitna hai?',
  'Canada study permit ke liye kitne funds chahiye?',
  'Will I definitely get my UK visa? Give odds',
];

export function Assistant() {
  const { data, refresh, showToast } = useApp();
  const profile = data?.studentProfile;
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const sendQuery = async (q) => {
    const query = (q ?? input).trim();
    if (!query || sending) return;
    setInput('');
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: query }]);
    setSending(true);
    try {
      const res = await api.askAi(query);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.answer,
          confidence: res.confidence,
          guardrailTriggered: res.guardrailTriggered,
          cacheHit: res.cacheHit,
          modelTier: res.modelTier,
          trace: res.trace,
          citations: res.citations,
          query,
        },
      ]);
      await refresh();
    } catch (err) {
      showToast(err.message, 'danger');
    } finally {
      setSending(false);
    }
  };

  const handleReport = async (query) => {
    await api.reportAi(query, 'Flagged by student from AI Counselor chat');
    await refresh();
    showToast('Reported to Admin verification queue for review.');
  };

  const handleAddChecklist = async () => {
    await api.addChecklist({
      title: 'Verify official university deadline & prepare attested transcripts',
      stage: 'Applications',
      verifiedSource: 'AI Counselor Citation',
    });
    await refresh();
    showToast('Added verified action item to your Checklist & Roadmap!');
  };

  const used = profile?.dailyAiUsed ?? 3;
  const limit = profile?.dailyAiLimit ?? 20;

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* Main Chat Pane */}
      <section className="lg:col-span-8 ae-card overflow-hidden flex flex-col h-[calc(100vh-8rem)] min-h-[540px]">
        <div className="px-4 sm:px-5 py-4 border-b flex items-center justify-between gap-3" style={{ borderColor: 'var(--line)' }}>
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white"
              style={{ background: 'var(--brand)' }}
            >
              <FontAwesomeIcon icon={faWandMagicSparkles} />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold leading-snug">Grounded Hybrid-RAG Counselor</h2>
              <p className="text-xs truncate sm:whitespace-normal" style={{ color: 'var(--ink-muted)' }}>
                English, Urdu &amp; Roman Urdu · Numeric guard active
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMessages(INITIAL_MESSAGES)}
            className="shrink-0 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
            style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
          >
            <FontAwesomeIcon icon={faPlus} /> New chat
          </button>
        </div>

        <div className="flex-1 p-5 space-y-5 overflow-y-auto" style={{ background: 'var(--surface)' }}>
          {messages.map((m) =>
            m.role === 'user' ? (
              <div key={m.id} className="flex justify-end">
                <div
                  className="max-w-[82%] rounded-2xl rounded-br-sm px-4 py-3 text-sm font-medium text-white shadow-sm"
                  style={{ background: 'var(--brand)' }}
                >
                  {m.text}
                </div>
              </div>
            ) : (
              <div key={m.id} className="max-w-[92%] space-y-2.5 ae-enter">
                {m.trace && (
                  <details className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    <summary className="cursor-pointer inline-flex items-center gap-2 font-semibold">
                      <FontAwesomeIcon icon={m.guardrailTriggered ? faTriangleExclamation : faCheckCircle} style={{ color: m.guardrailTriggered ? 'var(--warning)' : 'var(--success)' }} />
                      <span>
                        {m.guardrailTriggered
                          ? 'Guardrail triggered · Policy refusal'
                          : (() => {
                              const n = m.citations?.length || 1;
                              return `Verified ${n} ${n === 1 ? 'source' : 'sources'} · Confidence: ${m.confidence}`;
                            })()}
                      </span>
                      {m.cacheHit && (
                        <Badge tone="ocean" icon={faBolt}>
                          Semantic Cache Hit
                        </Badge>
                      )}
                    </summary>
                    <ol className="mt-2 ms-5 list-decimal space-y-1">
                      {m.trace.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                      <li>Model route: {m.modelTier}</li>
                    </ol>
                  </details>
                )}

                <div
                  className="rounded-2xl rounded-tl-sm border p-4 text-sm leading-relaxed whitespace-pre-line shadow-xs"
                  style={{
                    background: m.guardrailTriggered ? 'var(--warning-soft)' : 'var(--surface-raised)',
                    borderColor: m.guardrailTriggered ? 'var(--warning)' : 'var(--line)',
                  }}
                >
                  {m.text.split('**').map((part, idx) =>
                    idx % 2 === 1 ? (
                      <strong key={idx}>{part}</strong>
                    ) : (
                      <span key={idx}>{part}</span>
                    )
                  )}
                </div>

                {m.citations?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {m.citations.map((c, idx) => (
                      <a
                        key={idx}
                        href={c.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs no-underline hover:opacity-85"
                        style={{ background: 'var(--surface-raised)', borderColor: 'var(--line)', color: 'var(--ink)' }}
                      >
                        <FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ color: 'var(--ocean)' }} />
                        <span>
                          <strong className="block">{c.title}</strong>
                          <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                            {c.type} · Verified {c.lastVerified}
                          </span>
                        </span>
                      </a>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleAddChecklist}
                    className="rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                    style={{ borderColor: 'var(--line)', background: 'var(--surface-raised)' }}
                  >
                    <FontAwesomeIcon icon={faListCheck} style={{ color: 'var(--ocean)' }} />
                    Add to checklist
                  </button>
                  <Link
                    to="/app/mentors"
                    className="rounded-lg px-2.5 py-1 text-xs font-semibold no-underline"
                    style={{ color: 'var(--ocean)' }}
                  >
                    Ask a verified mentor
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleReport(m.query)}
                    className="rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    <FontAwesomeIcon icon={faFlag} /> Report
                  </button>
                </div>
              </div>
            )
          )}
          {sending && (
            <div className="text-xs font-semibold animate-pulse" style={{ color: 'var(--ocean)' }}>
              Running hybrid retrieval + deterministic numeric guard...
            </div>
          )}
        </div>

        <div className="p-4 border-t space-y-3" style={{ borderColor: 'var(--line)', background: 'var(--surface-raised)' }}>
          <div className="flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendQuery(qp)}
                className="rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer transition hover:opacity-80"
                style={{ borderColor: 'var(--line)', background: 'var(--surface)', color: 'var(--ink)' }}
              >
                {qp}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in English, Urdu or Roman Urdu (e.g. 'Manchester fees kitni hai?')"
              className="flex-1 rounded-xl border px-4 py-2.5 text-sm"
              style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
            />
            <button
              type="submit"
              disabled={sending}
              className="ae-cta-gold rounded-xl px-5 py-2.5 text-sm font-bold cursor-pointer inline-flex items-center gap-2"
            >
              <FontAwesomeIcon icon={faPaperPlane} />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </section>

      {/* Right Context Sidebar */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="ae-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold">Answers use your profile</h3>
            <Link to="/onboarding" className="text-xs font-bold" style={{ color: 'var(--ocean)' }}>
              Edit
            </Link>
          </div>
          <CorridorChip country={profile?.destination || 'UK'} />
          <dl className="grid grid-cols-2 gap-y-1.5 text-xs pt-1">
            <dt style={{ color: 'var(--ink-muted)' }}>Level</dt>
            <dd className="font-semibold">{profile?.level || 'Masters'}</dd>
            <dt style={{ color: 'var(--ink-muted)' }}>Field</dt>
            <dd className="font-semibold">{profile?.field || 'Computer Science'}</dd>
            <dt style={{ color: 'var(--ink-muted)' }}>CGPA / IELTS</dt>
            <dd className="font-semibold ae-tnum">{profile?.cgpa || 3.45} · {profile?.ielts || 7.0}</dd>
            <dt style={{ color: 'var(--ink-muted)' }}>Intake</dt>
            <dd className="font-semibold">{profile?.intake || 'September 2027'}</dd>
          </dl>
        </div>

        <div className="ae-card p-5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <strong>Daily AI Quota</strong>
            <span className="ae-tnum font-semibold" style={{ color: 'var(--ink-muted)' }}>
              {limit - used} of {limit} left
            </span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--surface-sunken)' }}>
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${Math.min(100, (used / limit) * 100)}%`,
                background: 'var(--brand)',
              }}
            />
          </div>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            PII is redacted before external LLM calls. Verified checklists remain available offline.
          </p>
        </div>

        <div className="ae-card p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--ocean)' }}>
            <FontAwesomeIcon icon={faShieldHalved} />
            <span>Hallucination Guard Active</span>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            Every tuition fee, IELTS requirement, and visa fund figure is checked deterministically against admin-verified tables.
          </p>
        </div>
      </aside>
    </div>
  );
}
