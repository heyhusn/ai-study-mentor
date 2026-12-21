import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMicrophone, faMicrophoneSlash, faVideo, faVideoSlash, faPhoneSlash, faShieldHalved, faCheckCircle } from '@fortawesome/free-solid-svg-icons';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { Badge } from '../../components/ui/Primitives';

export function LiveRoom() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { data } = useApp();
  const booking = data?.bookings?.find((b) => b.id === bookingId) || data?.bookings?.[0];
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const [audioOnly, setAudioOnly] = useState(false);

  return (
    <div className="space-y-4">
      <div className="ae-card overflow-hidden bg-[#081326] text-white">
        <div className="px-5 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-extrabold">Live Jitsi / LiveKit Counseling Room · {booking?.id}</div>
            <div className="text-xs text-slate-200">{booking?.mentorName} · {booking?.serviceTitle}</div>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="gold" icon={faShieldHalved}>Escrow Held: PKR {booking?.amountPkr?.toLocaleString()}</Badge>
            <button
              type="button"
              onClick={() => setAudioOnly(!audioOnly)}
              className="rounded-lg border border-white/25 px-3 py-1 text-xs font-semibold cursor-pointer"
            >
              {audioOnly ? 'Enable HD Video' : 'Low-Bandwidth Audio Mode'}
            </button>
          </div>
        </div>

        <div className="relative h-[420px] grid md:grid-cols-2 gap-4 p-5 items-center">
          <div className="relative h-full rounded-2xl overflow-hidden border border-white/15 bg-slate-900">
            {!audioOnly ? (
              <img src="/images/counseling-1on1.jpg" alt="Mentor video feed" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full grid place-items-center text-sm text-slate-200">Audio-only mode active (optimized for low-bandwidth PK connections)</div>
            )}
            <span className="absolute bottom-3 left-3 rounded-lg bg-black/60 px-3 py-1 text-xs font-bold">
              {booking?.mentorName} (Verified Mentor)
            </span>
          </div>

          <div className="relative h-full rounded-2xl overflow-hidden border border-white/15 bg-slate-900 flex flex-col items-center justify-center p-6 text-center space-y-3">
            <div className="h-16 w-16 shrink-0 rounded-full grid place-items-center text-xl font-extrabold text-white" style={{ background: 'var(--brand)' }}>
              {data?.studentProfile?.initials || 'SK'}
            </div>
            <div className="text-sm font-bold">{data?.studentProfile?.name || 'Sara Khan'} (You)</div>
            <div className="text-xs text-slate-300">
              {cam && !audioOnly ? 'Camera ON' : 'Camera OFF'} · {mic ? 'Microphone ON' : 'Muted'}
            </div>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-white/10 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setMic(!mic)}
            className="h-11 w-11 rounded-full grid place-items-center cursor-pointer"
            style={{ background: mic ? 'rgba(255,255,255,0.14)' : '#dc2626' }}
            aria-label="Toggle mic"
          >
            <FontAwesomeIcon icon={mic ? faMicrophone : faMicrophoneSlash} />
          </button>
          <button
            type="button"
            onClick={() => setCam(!cam)}
            className="h-11 w-11 rounded-full grid place-items-center cursor-pointer"
            style={{ background: cam ? 'rgba(255,255,255,0.14)' : '#dc2626' }}
            aria-label="Toggle camera"
          >
            <FontAwesomeIcon icon={cam ? faVideo : faVideoSlash} />
          </button>
          <button
            type="button"
            onClick={() => navigate(`/app/after-session/${booking?.id}`)}
            className="rounded-full bg-red-600 ae-no-hover px-5 py-2.5 text-xs font-extrabold cursor-pointer inline-flex items-center gap-2"
          >
            <FontAwesomeIcon icon={faPhoneSlash} /> End &amp; Confirm Session
          </button>
        </div>
      </div>
    </div>
  );
}

export function AfterSession() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { data, refresh, showToast } = useApp();
  const booking = data?.bookings?.find((b) => b.id === bookingId) || data?.bookings?.[0];
  const [rating, setRating] = useState(5);
  const [disputeReason, setDisputeReason] = useState('');

  if (!booking) return null;

  const confirmRelease = async () => {
    if (booking.state === 'funded') {
      await api.transitionBooking(booking.id, 'completed');
    }
    await api.transitionBooking(booking.id, 'released');
    await refresh();
    showToast('Session confirmed & escrow funds released to mentor wallet!');
    navigate('/app/bookings');
  };

  const openDispute = async () => {
    await api.transitionBooking(booking.id, 'disputed', disputeReason || 'Session issue reported by student');
    await refresh();
    showToast('Dispute opened — funds frozen in escrow for Admin review.', 'danger');
    navigate('/app/bookings');
  };

  return (
    <div className="max-w-xl mx-auto ae-card p-7 space-y-5">
      <div className="flex items-center gap-2 text-sm font-extrabold" style={{ color: 'var(--ocean)' }}>
        <FontAwesomeIcon icon={faCheckCircle} />
        <span>Post-Session Escrow Confirmation</span>
      </div>
      <h2 className="text-xl font-extrabold">How was your call with {booking.mentorName}?</h2>
      <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>
        Confirming releases PKR {booking.mentorNetPkr.toLocaleString()} (88%) to your mentor and PKR {booking.platformFeePkr.toLocaleString()} (12%) platform fee from {booking.escrowRef}.
      </p>

      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            type="button"
            key={n}
            onClick={() => setRating(n)}
            className="rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer"
            style={{
              background: rating >= n ? 'var(--gold-soft)' : 'var(--surface)',
              borderColor: rating >= n ? 'var(--gold)' : 'var(--line)',
            }}
          >
            {n} ★
          </button>
        ))}
      </div>

      <button type="button" onClick={confirmRelease} className="ae-cta-gold w-full rounded-xl py-3 text-sm font-bold cursor-pointer">
        Confirm Session Completed &amp; Release Escrow
      </button>

      <div className="border-t pt-4 space-y-2" style={{ borderColor: 'var(--line)' }}>
        <span className="text-xs font-bold block">Mentor absent or issue during session?</span>
        <input
          type="text"
          value={disputeReason}
          onChange={(e) => setDisputeReason(e.target.value)}
          placeholder="Describe issue to freeze escrow and open admin dispute..."
          className="w-full rounded-xl border px-3.5 py-2 text-xs"
          style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
        />
        <button
          type="button"
          onClick={openDispute}
          className="rounded-xl border px-4 py-2 text-xs font-bold cursor-pointer"
          style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
        >
          Freeze Funds &amp; Open Dispute
        </button>
      </div>
    </div>
  );
}
