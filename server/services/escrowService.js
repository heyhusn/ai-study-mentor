import { getDb, saveDb } from '../data/store.js';

const VALID_TRANSITIONS = {
  requested: ['confirmed', 'refunded'],
  confirmed: ['funded', 'refunded'],
  funded: ['completed', 'disputed', 'refunded'],
  completed: ['released', 'disputed'],
  disputed: ['released', 'refunded'],
  released: [],
  refunded: [],
};

export function createEscrowBooking({ mentorId, serviceId, slotLabel, paymentMethod = 'Safepay Sandbox (Card •••• 4242)', notes = '' }) {
  const db = getDb();
  const mentor = db.mentors.find((m) => m.id === mentorId);
  if (!mentor) throw new Error('Mentor not found');
  const service = mentor.services.find((s) => s.id === serviceId) || mentor.services[0];

  const amountPkr = service.pricePkr;
  const platformFeePkr = Math.round(amountPkr * 0.12);
  const mentorNetPkr = amountPkr - platformFeePkr;
  const id = `BK-${Math.floor(2100 + Math.random() * 7800)}`;
  const escrowRef = `ESC-${Math.floor(10000 + Math.random() * 89999)}`;

  const booking = {
    id,
    studentId: db.studentProfile.id,
    studentName: db.studentProfile.name,
    mentorId: mentor.id,
    mentorName: mentor.name,
    university: mentor.university,
    country: mentor.country,
    serviceTitle: service.title,
    slotLabel: slotLabel || (mentor.slots[0] ? `${mentor.slots[0].day} · ${mentor.slots[0].pkt}` : 'Flexible PKT'),
    amountPkr,
    platformFeePkr,
    mentorNetPkr,
    state: 'funded',
    escrowRef,
    paymentMethod,
    notes,
    createdAt: new Date().toISOString(),
  };

  db.bookings.unshift(booking);
  db.escrowLedger.unshift({
    id: `LED-${Date.now().toString().slice(-4)}`,
    bookingId: id,
    escrowRef,
    debitAccount: 'Student_Safepay_Sandbox',
    creditAccount: 'Escrow_Hold_Liability',
    amountPkr,
    type: 'ESCROW_FUND',
    timestamp: new Date().toISOString(),
  });
  db.notifications.unshift({
    id: `not-${Date.now()}`,
    title: `Escrow funded for ${mentor.name}`,
    body: `PKR ${amountPkr.toLocaleString()} held safely under ${escrowRef}.`,
    time: 'Just now',
    unread: true,
  });

  saveDb();
  return booking;
}

export function transitionBookingState(bookingId, targetState, reason = '') {
  const db = getDb();
  const booking = db.bookings.find((b) => b.id === bookingId);
  if (!booking) throw new Error('Booking not found');

  const allowed = VALID_TRANSITIONS[booking.state] || [];
  if (!allowed.includes(targetState)) {
    throw new Error(`Invalid FSM transition from "${booking.state}" to "${targetState}"`);
  }

  booking.state = targetState;
  const now = new Date().toISOString();

  if (targetState === 'released') {
    db.escrowLedger.unshift(
      {
        id: `LED-${Date.now().toString().slice(-4)}A`,
        bookingId: booking.id,
        escrowRef: booking.escrowRef,
        debitAccount: 'Escrow_Hold_Liability',
        creditAccount: `Mentor_Wallet_${booking.mentorName.split(' ')[0]}`,
        amountPkr: booking.mentorNetPkr,
        type: 'ESCROW_RELEASE_NET',
        timestamp: now,
      },
      {
        id: `LED-${Date.now().toString().slice(-4)}B`,
        bookingId: booking.id,
        escrowRef: booking.escrowRef,
        debitAccount: 'Escrow_Hold_Liability',
        creditAccount: 'Platform_Commission_12pct',
        amountPkr: booking.platformFeePkr,
        type: 'COMMISSION_CREDIT',
        timestamp: now,
      }
    );
  } else if (targetState === 'refunded') {
    db.escrowLedger.unshift({
      id: `LED-${Date.now().toString().slice(-4)}R`,
      bookingId: booking.id,
      escrowRef: booking.escrowRef,
      debitAccount: 'Escrow_Hold_Liability',
      creditAccount: 'Student_Safepay_Refund',
      amountPkr: booking.amountPkr,
      type: 'ESCROW_REFUND',
      timestamp: now,
    });
  } else if (targetState === 'disputed') {
    db.adminQueue.disputes.unshift({
      id: `DSP-${Math.floor(500 + Math.random() * 499)}`,
      bookingId: booking.id,
      student: booking.studentName,
      mentor: booking.mentorName,
      amountPkr: booking.amountPkr,
      reason: reason || 'Student opened post-session dispute',
      status: 'open',
    });
  }

  saveDb();
  return booking;
}
