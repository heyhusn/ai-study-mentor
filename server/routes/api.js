import express from 'express';
import { getDb, saveDb, resetDb } from '../data/store.js';
import { runGroundedRag, maskContacts } from '../services/aiService.js';
import { computeRecommendations } from '../services/recommender.js';
import { createEscrowBooking, transitionBookingState } from '../services/escrowService.js';
import { isDataUrl, isKnownImageUrl, removeUpload, saveImageDataUrl } from '../services/uploads.js';

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'abroad-ease-node-api', timestamp: new Date().toISOString() });
});

router.get('/bootstrap', (_req, res) => {
  const db = getDb();
  res.json(db);
});

router.post('/reset', (_req, res) => {
  const fresh = resetDb();
  res.json({ ok: true, data: fresh });
});

// Profile & Onboarding
router.put('/profile', (req, res) => {
  const db = getDb();
  db.studentProfile = { ...db.studentProfile, ...req.body };
  saveDb();
  res.json(db.studentProfile);
});

// AI Counseling Engine (Hybrid RAG + Guardrail + Citations)
router.post('/ai/ask', (req, res) => {
  const db = getDb();
  const { query } = req.body;
  if (!query || !query.trim()) {
    return res.status(400).json({ error: 'Query is required' });
  }
  if (db.studentProfile.dailyAiUsed >= db.studentProfile.dailyAiLimit) {
    return res.status(429).json({
      limitReached: true,
      error: 'Daily free counseling quota reached (20/20). Verified checklists remain available.',
    });
  }
  db.studentProfile.dailyAiUsed += 1;
  const result = runGroundedRag(query.trim());
  res.json({ ...result, dailyAiUsed: db.studentProfile.dailyAiUsed, dailyAiLimit: db.studentProfile.dailyAiLimit });
});

router.post('/ai/report', (req, res) => {
  const db = getDb();
  const { query, reason } = req.body;
  db.adminQueue.reportedAnswers.unshift({
    id: `rep-${Date.now().toString().slice(-4)}`,
    query: query || 'Reported AI response',
    reason: reason || 'User flagged possible discrepancy',
    reportedBy: db.studentProfile.name,
    status: 'open',
  });
  saveDb();
  res.json({ ok: true, reportedAnswers: db.adminQueue.reportedAnswers });
});

router.post('/ai/sop-review', (req, res) => {
  const { text = '', targetCountry = 'UK' } = req.body;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const hasGoal = /research|career|goal|master|msc|study/i.test(text);
  const hasBackground = /bachelor|cgpa|project|experience|university|degree/i.test(text);
  const score = Math.min(95, 52 + (wordCount > 80 ? 18 : 6) + (hasGoal ? 12 : 0) + (hasBackground ? 12 : 0));

  res.json({
    rubricScore: score,
    wordCount,
    note: 'Rubric-based feedback only (no ghostwriting per Abroad Ease ethics policy).',
    strengths: [
      hasBackground ? 'Connects academic background or projects to postgraduate readiness.' : 'Clear opening intent.',
      `Aligned for ${targetCountry} admissions committee expectations.`,
    ],
    improvements: [
      wordCount < 120 ? 'Expand technical project impact & quantitative outcomes (target 450–700 words).' : 'Tighten transition between past work and module selection.',
      !hasGoal ? 'Explicitly state post-graduation career impact in Pakistan or target industry.' : 'Cite 2 specific modules or faculty labs at the target university.',
    ],
  });
});

// Recommender (Safe / Target / Reach MCDM)
router.post('/recommender', (req, res) => {
  const result = computeRecommendations(req.body || {});
  res.json(result);
});

// Checklist
router.patch('/checklist/:id', (req, res) => {
  const db = getDb();
  const item = db.checklistItems.find((c) => c.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Checklist item not found' });
  item.done = typeof req.body.done === 'boolean' ? req.body.done : !item.done;
  saveDb();
  res.json(item);
});

router.post('/checklist', (req, res) => {
  const db = getDb();
  const { title, stage = 'Applications', due = '2027-04-15', verifiedSource = 'AI Assistant' } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const item = { id: `chk-${Date.now().toString().slice(-4)}`, stage, title, due, done: false, verifiedSource };
  db.checklistItems.push(item);
  saveDb();
  res.status(201).json(item);
});

// Mentors & Bookings + Escrow FSM
router.get('/mentors', (req, res) => {
  const db = getDb();
  const { country, search } = req.query;
  let list = db.mentors;
  if (country && country !== 'All') {
    list = list.filter((m) => m.country === country);
  }
  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.university.toLowerCase().includes(q) ||
        m.program.toLowerCase().includes(q) ||
        m.city.toLowerCase().includes(q)
    );
  }
  res.json(list);
});


// ───────────── Mentor gigs (Fiverr-style listings with photos) ─────────────
const GIG_CATEGORIES = ['Profile Strategy', 'SOP & CV', 'Interview Prep', 'Research & Funding', 'Visa & Permit', 'Housing & Budget'];
const MAX_GIG_PHOTOS = 5;

function readGigFields(body = {}) {
  const title = String(body.title || '').trim();
  const description = String(body.description || '').trim();
  const category = String(body.category || '').trim();
  const duration = String(body.duration || '45 min').trim().slice(0, 40) || '45 min';
  const pricePkr = Math.round(Number(body.pricePkr));
  const images = Array.isArray(body.images) ? body.images : [];

  if (title.length < 8 || title.length > 90) throw new Error('Gig title must be 8 to 90 characters');
  if (!GIG_CATEGORIES.includes(category)) throw new Error('Pick a category for your gig');
  if (description.length < 20 || description.length > 1200) throw new Error('Description must be 20 to 1,200 characters');
  if (!Number.isFinite(pricePkr) || pricePkr < 500 || pricePkr > 50000) throw new Error('Price must be between PKR 500 and PKR 50,000');
  if (images.length < 1) throw new Error('Add at least one photo to your gig');
  if (images.length > MAX_GIG_PHOTOS) throw new Error(`You can add up to ${MAX_GIG_PHOTOS} photos per gig`);

  return { title, description, category, duration, pricePkr, images };
}

/** New photos (data URLs) are saved to disk; photos already on the gig are kept as-is. */
function storeGigImages(images) {
  const saved = [];
  try {
    return images.map((img) => {
      if (isDataUrl(img)) {
        const url = saveImageDataUrl(img, 'gigs');
        saved.push(url);
        return url;
      }
      if (isKnownImageUrl(img)) return img;
      throw new Error('One of the photos is not valid');
    });
  } catch (err) {
    saved.forEach(removeUpload);
    throw err;
  }
}

function syncMentorStartingPrice(mentor) {
  const prices = (mentor.services || []).map((s) => s.pricePkr).filter(Number.isFinite);
  if (prices.length) mentor.pricePkr = Math.min(...prices);
}

router.get('/gig-categories', (_req, res) => res.json(GIG_CATEGORIES));

router.post('/mentors/:mentorId/gigs', (req, res) => {
  const db = getDb();
  const mentor = db.mentors.find((m) => m.id === req.params.mentorId);
  if (!mentor) return res.status(404).json({ error: 'Mentor not found' });
  try {
    const fields = readGigFields(req.body);
    const images = storeGigImages(fields.images);
    const gig = {
      id: `srv-${mentor.id.replace(/^men-/, '')}-${Date.now().toString(36)}`,
      ...fields,
      images,
    };
    mentor.services = [gig, ...(mentor.services || [])];
    syncMentorStartingPrice(mentor);
    saveDb();
    res.status(201).json(gig);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/mentors/:mentorId/gigs/:gigId', (req, res) => {
  const db = getDb();
  const mentor = db.mentors.find((m) => m.id === req.params.mentorId);
  const gig = mentor?.services?.find((s) => s.id === req.params.gigId);
  if (!gig) return res.status(404).json({ error: 'Gig not found' });
  try {
    const fields = readGigFields(req.body);
    const previous = gig.images || [];
    const images = storeGigImages(fields.images);
    Object.assign(gig, fields, { images });
    previous.filter((url) => !images.includes(url)).forEach(removeUpload);
    syncMentorStartingPrice(mentor);
    saveDb();
    res.json(gig);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/mentors/:mentorId/gigs/:gigId', (req, res) => {
  const db = getDb();
  const mentor = db.mentors.find((m) => m.id === req.params.mentorId);
  const gig = mentor?.services?.find((s) => s.id === req.params.gigId);
  if (!gig) return res.status(404).json({ error: 'Gig not found' });
  if (mentor.services.length <= 1) {
    return res.status(400).json({ error: 'Keep at least one live gig so students can still book you' });
  }
  mentor.services = mentor.services.filter((s) => s.id !== gig.id);
  (gig.images || []).forEach(removeUpload);
  syncMentorStartingPrice(mentor);
  saveDb();
  res.json({ ok: true });
});

router.put('/mentors/:mentorId/avatar', (req, res) => {
  const db = getDb();
  const mentor = db.mentors.find((m) => m.id === req.params.mentorId);
  if (!mentor) return res.status(404).json({ error: 'Mentor not found' });
  try {
    const url = saveImageDataUrl(req.body?.image, 'avatars');
    removeUpload(mentor.avatarImage);
    mentor.avatarImage = url;
    saveDb();
    res.json({ avatarImage: url });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/bookings', (req, res) => {
  try {
    const booking = createEscrowBooking(req.body || {});
    res.status(201).json(booking);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/bookings/:id/transition', (req, res) => {
  try {
    const { state, reason } = req.body;
    const booking = transitionBookingState(req.params.id, state, reason);
    res.json(booking);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Messages with Contact-Masking Guard
router.post('/messages/:threadId', (req, res) => {
  const db = getDb();
  const thread = db.chatThreads.find((t) => t.id === req.params.threadId);
  if (!thread) return res.status(404).json({ error: 'Thread not found' });
  const { text } = req.body;
  if (!text || !text.trim()) return res.status(400).json({ error: 'Message text required' });

  const { clean, masked } = maskContacts(text.trim());
  if (masked) thread.strikes += 1;

  const msg = {
    id: `m-${Date.now()}`,
    sender: 'student',
    text: clean,
    masked,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
  thread.messages.push(msg);
  saveDb();
  res.status(201).json({ message: msg, threadStrikes: thread.strikes });
});

// Community
router.post('/community', (req, res) => {
  const db = getDb();
  const { title, body, country = 'UK' } = req.body;
  if (!title || !body) return res.status(400).json({ error: 'Title and body required' });
  const post = {
    id: `post-${Date.now()}`,
    author: db.studentProfile.name,
    badge: `${db.studentProfile.level} Applicant`,
    country,
    title,
    body,
    likes: 1,
    replies: 0,
    time: 'Just now',
  };
  db.communityPosts.unshift(post);
  saveDb();
  res.status(201).json(post);
});

router.post('/community/:id/like', (req, res) => {
  const db = getDb();
  const post = db.communityPosts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  post.likes += 1;
  saveDb();
  res.json(post);
});

// Mentor Application with Profile Photo Upload
router.post('/mentors/apply', (req, res) => {
  const db = getDb();
  const { name, university, country = 'UK', city = '', program = 'MSc Computer Science', pricePkr = 3500, bio = '', avatarUrl = '' } = req.body || {};
  if (!name || !university) {
    return res.status(400).json({ error: 'Name and university are required' });
  }
  const app = {
    id: `app-${Date.now().toString().slice(-4)}`,
    name: name.trim(),
    university: university.trim(),
    country,
    city: city.trim() || country,
    program: program.trim() || 'Postgraduate Student',
    pricePkr: Number(pricePkr) || 3500,
    bio: bio.trim() || `Verified Pakistani mentor studying at ${university.trim()} (${country}).`,
    avatarUrl: avatarUrl || '/images/counseling-1on1.jpg',
    docStatus: 'OCR Queued: Enrolment document received',
    submitted: new Date().toISOString().slice(0, 10),
    status: 'pending',
  };
  db.adminQueue.mentorApplications.unshift(app);
  saveDb();
  res.status(201).json(app);
});

// Admin actions (Verify mentor, Verify fact card, Resolve dispute)
router.post('/admin/mentors/:appId/decide', (req, res) => {
  const db = getDb();
  const app = db.adminQueue.mentorApplications.find((a) => a.id === req.params.appId);
  if (!app) return res.status(404).json({ error: 'Application not found' });
  const approved = req.body.decision === 'approve';
  app.status = approved ? 'approved' : 'rejected';

  if (approved && !db.mentors.some((m) => m.name.toLowerCase() === app.name.toLowerCase())) {
    const initials = app.name
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const id = `men-${Date.now().toString().slice(-4)}`;
    let avatarImage = '';
    if (isDataUrl(app.avatarUrl)) {
      try {
        avatarImage = saveImageDataUrl(app.avatarUrl, 'avatars');
      } catch {
        avatarImage = '';
      }
    } else if (isKnownImageUrl(app.avatarUrl)) {
      avatarImage = app.avatarUrl;
    }
    db.mentors.unshift({
      id,
      name: app.name,
      initials,
      university: app.university,
      program: app.program || 'MSc Computer Science',
      country: app.country,
      city: app.city || app.country,
      fromCity: 'Pakistan',
      verified: true,
      topMentor: false,
      rating: 5.0,
      reviewCount: 0,
      pricePkr: Number(app.pricePkr) || 3500,
      responseTime: 'Under 4 hrs',
      languages: ['English', 'Urdu'],
      bio: app.bio || `Verified mentor currently studying at ${app.university}.`,
      image: avatarImage || '/images/counseling-1on1.jpg',
      avatarImage,
      services: [
        {
          id: `srv-${id}-1`,
          title: '1-on-1 Study Abroad Guidance (45 min)',
          pricePkr: Number(app.pricePkr) || 3500,
          duration: '45 min',
          category: 'Profile Strategy',
          description: `A friendly 45 minute call with ${app.name}, currently at ${app.university}. Bring your questions about applications, funding and life abroad.`,
          images: ['/images/gigs/default-1.jpg'],
        },
      ],
      slots: [
        { id: `sl-${id}-1`, day: 'Sat 21 Dec', pkt: '18:00 PKT', local: 'Local Time', available: true },
      ],
    });
  }

  saveDb();
  res.json(app);
});

router.post('/admin/facts/:factId/verify', (req, res) => {
  const db = getDb();
  const fact = db.factCards.find((f) => f.id === req.params.factId);
  if (!fact) return res.status(404).json({ error: 'Fact card not found' });
  fact.status = 'verified';
  fact.changeDetected = false;
  fact.lastVerified = new Date().toISOString().slice(0, 10);
  saveDb();
  res.json(fact);
});

router.post('/admin/disputes/:id/resolve', (req, res) => {
  const db = getDb();
  const dispute = db.adminQueue.disputes.find((d) => d.id === req.params.id);
  if (!dispute) return res.status(404).json({ error: 'Dispute not found' });
  const { resolution } = req.body; // 'refund' | 'release'
  dispute.status = resolution === 'refund' ? 'refunded' : 'released';
  try {
    transitionBookingState(dispute.bookingId, resolution === 'refund' ? 'refunded' : 'released');
  } catch {
    // Booking may already be finalized in seed data
  }
  saveDb();
  res.json(dispute);
});

export default router;
