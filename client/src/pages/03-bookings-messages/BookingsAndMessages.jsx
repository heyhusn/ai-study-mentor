import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faVideo, faShieldHalved, faPaperPlane, faTriangleExclamation, faCheckCircle } from '@fortawesome/free-solid-svg-icons';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { Badge, CorridorChip } from '../../components/ui/Primitives';

const FSM_STEPS = ['requested', 'confirmed', 'funded', 'completed', 'released'];

export function Bookings() {
  const { data, refresh, showToast } = useApp();
  const bookings = data?.bookings || [];

  const advanceState = async (booking, nextState) => {
    try {
      await api.transitionBooking(booking.id, nextState, nextState === 'disputed' ? 'Opened from Bookings page' : '');
      await refresh();
      showToast(`Booking ${booking.id} transitioned to ${nextState.toUpperCase()}`);
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  return (
    <div className="space-y-6">
      <div className="ae-card ae-banner-gradient p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-100">Escrow Finite-State Machine</span>
          <h2 className="text-xl font-extrabold mt-1 text-white">My Mentorship Bookings</h2>
          <p className="text-xs text-teal-50 mt-1">
            States: requested → confirmed → funded → completed → released / disputed / refunded.
          </p>
        </div>
        <Link to="/app/mentors" className="rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold no-underline" style={{ color: 'var(--brand)' }}>
          + Book New Mentor
        </Link>
      </div>

      <div className="space-y-4">
        {bookings.map((b) => {
          const stepIndex = FSM_STEPS.indexOf(b.state);
          return (
            <div key={b.id} className="ae-card p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-xs font-bold ae-tnum" style={{ color: 'var(--ink-muted)' }}>{b.id} · {b.escrowRef}</span>
                    <CorridorChip country={b.country} />
                    <Badge tone={b.state === 'released' ? 'verified' : b.state === 'disputed' || b.state === 'refunded' ? 'danger' : 'gold'}>
                      {b.state.toUpperCase()}
                    </Badge>
                  </div>
                  <h3 className="text-base font-extrabold">{b.mentorName} — {b.serviceTitle}</h3>
                  <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>{b.university} · {b.slotLabel}</p>
                </div>
                <div className="text-right">
                  <div className="text-base font-extrabold ae-tnum">PKR {b.amountPkr.toLocaleString()}</div>
                  <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>{b.paymentMethod}</div>
                </div>
              </div>

              {/* Progress Rail */}
              <div className="grid grid-cols-5 gap-2 text-center text-[11px] font-bold">
                {FSM_STEPS.map((st, idx) => {
                  const active = stepIndex >= idx;
                  return (
                    <div key={st} className="space-y-1">
                      <div
                        className="h-1.5 rounded-full"
                        style={{ background: active ? 'var(--ocean)' : 'var(--surface-sunken)' }}
                      />
                      <span className="capitalize" style={{ color: active ? 'var(--ink)' : 'var(--ink-muted)' }}>
                        {st}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t" style={{ borderColor: 'var(--line)' }}>
                {b.state === 'funded' && (
                  <>
                    <Link
                      to={`/app/room/${b.id}`}
                      className="ae-cta-gold rounded-xl px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 no-underline"
                    >
                      <FontAwesomeIcon icon={faVideo} /> Join Video Session
                    </Link>
                    <button
                      type="button"
                      onClick={() => advanceState(b, 'completed')}
                      className="rounded-xl border px-3.5 py-2 text-xs font-bold cursor-pointer"
                      style={{ borderColor: 'var(--ocean)', color: 'var(--ocean)' }}
                    >
                      Mark Session Completed
                    </button>
                  </>
                )}
                {b.state === 'completed' && (
                  <>
                    <button
                      type="button"
                      onClick={() => advanceState(b, 'released')}
                      className="ae-cta-gold rounded-xl px-4 py-2 text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <FontAwesomeIcon icon={faCheckCircle} /> Confirm &amp; Release Escrow
                    </button>
                    <button
                      type="button"
                      onClick={() => advanceState(b, 'disputed')}
                      className="rounded-xl border px-3.5 py-2 text-xs font-bold cursor-pointer"
                      style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                    >
                      Open Dispute
                    </button>
                  </>
                )}
                <Link to="/app/messages" className="rounded-xl border px-3.5 py-2 text-xs font-bold no-underline" style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}>
                  Message Mentor
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Messages() {
  const { data, refresh, showToast } = useApp();
  const threads = data?.chatThreads || [];
  const [activeId, setActiveId] = useState(threads[0]?.id || 'thr-ayesha');
  const [text, setText] = useState('');

  const activeThread = threads.find((t) => t.id === activeId) || threads[0];

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeThread) return;
    const res = await api.sendMessage(activeThread.id, text.trim());
    setText('');
    await refresh();
    if (res.message?.masked) {
      showToast('Anti-bypass guard: Contact details were automatically masked!', 'danger');
    }
  };

  return (
    <div className="ae-card overflow-hidden grid md:grid-cols-12 min-h-[580px]">
      {/* Thread List */}
      <aside className="md:col-span-4 border-b md:border-b-0 md:border-e p-3 space-y-2" style={{ borderColor: 'var(--line)' }}>
        <div className="px-2 py-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
          Mentor Conversations
        </div>
        {threads.map((th) => (
          <button
            type="button"
            key={th.id}
            onClick={() => setActiveId(th.id)}
            className="w-full text-left rounded-xl p-3 flex items-center gap-3 cursor-pointer border"
            style={{
              background: th.id === activeThread?.id ? 'var(--brand-soft)' : 'transparent',
              borderColor: th.id === activeThread?.id ? 'var(--ocean)' : 'transparent',
            }}
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-xs font-bold text-white" style={{ background: 'var(--brand)' }}>
              {th.mentorInitials}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold truncate">{th.mentorName}</div>
              <div className="text-xs truncate" style={{ color: 'var(--ink-muted)' }}>
                {th.messages[th.messages.length - 1]?.text}
              </div>
            </div>
          </button>
        ))}
      </aside>

      {/* Active Chat */}
      <section className="md:col-span-8 flex flex-col">
        <div className="p-4 border-b flex items-center justify-between gap-3" style={{ borderColor: 'var(--line)' }}>
          <div>
            <div className="text-sm font-extrabold">{activeThread?.mentorName}</div>
            <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              In-platform WebSocket chat · Contact-masking engine active
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone={activeThread?.strikes > 0 ? 'danger' : 'verified'} icon={faShieldHalved}>
              Strikes: {activeThread?.strikes || 0}
            </Badge>
          </div>
        </div>

        <div className="px-4 py-2 text-xs flex items-center gap-2" style={{ background: 'var(--warning-soft)', color: 'var(--warning-ink)' }}>
          <FontAwesomeIcon icon={faTriangleExclamation} />
          <span>Try typing a phone number (e.g. 0300-1234567) or email to test the live anti-bypass regex masking engine.</span>
        </div>

        <div className="flex-1 p-4 space-y-3 overflow-y-auto" style={{ background: 'var(--surface)' }}>
          {activeThread?.messages?.map((m) => (
            <div key={m.id} className={`flex ${m.sender === 'student' ? 'justify-end' : 'justify-start'}`}>
              <div
                className="max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-xs"
                style={{
                  background: m.sender === 'student' ? 'var(--brand)' : 'var(--surface-raised)',
                  color: m.sender === 'student' ? '#fff' : 'var(--ink)',
                  border: m.sender === 'student' ? 'none' : '1px solid var(--line)',
                }}
              >
                <div>{m.text}</div>
                <div className="text-[10px] opacity-70 mt-1 flex items-center gap-2">
                  <span>{m.time}</span>
                  {m.masked && <span className="font-bold text-amber-300">· Contact Masked</span>}
                </div>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSend} className="p-3 border-t flex gap-2" style={{ borderColor: 'var(--line)' }}>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a message (phone numbers, WhatsApp & emails are auto-masked)..."
            className="flex-1 rounded-xl border px-3.5 py-2 text-sm"
            style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
          />
          <button type="submit" className="ae-cta-gold rounded-xl px-4 py-2 text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
            <FontAwesomeIcon icon={faPaperPlane} /> Send
          </button>
        </form>
      </section>
    </div>
  );
}
