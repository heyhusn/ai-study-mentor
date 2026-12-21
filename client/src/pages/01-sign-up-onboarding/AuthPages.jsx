import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLock, faUserPlus, faShieldHalved, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { PublicHeader } from '../../components/layout/PublicHeader';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';

export function SignIn() {
  const navigate = useNavigate();
  const { setRole, showToast } = useApp();
  const [email, setEmail] = useState('sara.khan@umt.edu.pk');
  const [password, setPassword] = useState('••••••••••');
  const [selectedRole, setSelectedRole] = useState('student');

  const handleSubmit = (e) => {
    e.preventDefault();
    setRole(selectedRole);
    showToast(`Signed in as ${selectedRole} (${email})`);
    navigate(selectedRole === 'admin' ? '/app/admin' : selectedRole === 'mentor' ? '/app/mentor-dashboard' : '/app/assistant');
  };

  return (
    <div className="min-h-screen flex flex-col ae-geo-bg">
      <PublicHeader />
      <div className="flex-1 flex items-center justify-center p-4 py-12">
        <div className="ae-card w-full max-w-4xl overflow-hidden grid md:grid-cols-2">
          <div
            className="p-8 text-white flex flex-col justify-between"
            style={{ background: 'var(--brand)' }}
          >
            <div>
              <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold bg-white/15">
                <FontAwesomeIcon icon={faShieldHalved} /> Grounded &amp; Escrow Protected
              </span>
              <h2 className="text-2xl font-extrabold mt-4">Welcome back to Abroad Ease</h2>
              <p className="text-sm text-slate-200 mt-2 leading-relaxed">
                Access your verified study-abroad shortlist, AI counselor history with citations, and escrow-protected mentor sessions.
              </p>
            </div>
            <img
              src="/images/counseling-1on1.jpg"
              alt="Mentorship session"
              className="mt-6 h-44 w-full object-cover rounded-xl border border-white/20"
            />
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            <div>
              <h1 className="text-2xl font-extrabold">Sign in</h1>
              <p className="text-sm mt-1" style={{ color: 'var(--ink-muted)' }}>
                Select a portal role to test the full FYP experience.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'student', label: 'Student' },
                { id: 'mentor', label: 'Mentor' },
                { id: 'admin', label: 'Admin' },
              ].map((r) => (
                <button
                  type="button"
                  key={r.id}
                  onClick={() => setSelectedRole(r.id)}
                  className="rounded-xl border py-2 text-xs font-bold cursor-pointer"
                  style={{
                    background: selectedRole === r.id ? 'var(--brand)' : 'var(--surface)',
                    color: selectedRole === r.id ? '#fff' : 'var(--ink)',
                    borderColor: selectedRole === r.id ? 'var(--brand)' : 'var(--line)',
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold">Email address</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold">Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
              />
            </label>

            <button type="submit" className="ae-cta-gold w-full rounded-xl py-3 text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-2">
              <FontAwesomeIcon icon={faLock} />
              <span>Continue to {selectedRole} portal</span>
            </button>

            <p className="text-xs text-center" style={{ color: 'var(--ink-muted)' }}>
              New student?{' '}
              <Link to="/signup" className="font-bold" style={{ color: 'var(--ocean)' }}>
                Create an account
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export function SignUp() {
  const navigate = useNavigate();
  const { showToast, refresh } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Lahore');
  const [destination, setDestination] = useState('UK');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.updateProfile({
        name: name || 'Sara Khan',
        initials: (name || 'SK').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(),
        email: email || 'student@abroadease.pk',
        city,
        destination,
      });
      await refresh();
      showToast('Account created! Let us personalize your study-abroad plan.');
      navigate('/onboarding');
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  return (
    <div className="min-h-screen flex flex-col ae-geo-bg">
      <PublicHeader />
      <div className="flex-1 flex items-center justify-center p-4 py-12">
        <form onSubmit={handleSubmit} className="ae-card w-full max-w-lg p-8 space-y-5">
          <div>
            <h1 className="text-2xl font-extrabold">Create student account</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--ink-muted)' }}>
              Get verified UK, Canada, Australia &amp; Germany university matches in under 5 minutes.
            </p>
          </div>
          <label className="block space-y-1.5">
            <span className="text-xs font-bold">Full name</span>
            <input
              type="text"
              required
              placeholder="e.g. Ali Raza"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
              style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-bold">Email</span>
            <input
              type="email"
              required
              placeholder="you@university.edu.pk"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
              style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold">City in Pakistan</span>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-bold">Target Destination</span>
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
              >
                <option value="UK">United Kingdom</option>
                <option value="Canada">Canada</option>
                <option value="Australia">Australia</option>
                <option value="Germany">Germany</option>
              </select>
            </label>
          </div>
          <button type="submit" className="ae-cta-gold w-full rounded-xl py-3 text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-2">
            <FontAwesomeIcon icon={faUserPlus} />
            <span>Create account &amp; continue</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export function Onboarding() {
  const navigate = useNavigate();
  const { data, refresh, showToast } = useApp();
  const p = data?.studentProfile || {};
  const [form, setForm] = useState({
    destination: p.destination || 'UK',
    level: p.level || 'Masters',
    field: p.field || 'Computer Science',
    cgpa: p.cgpa || 3.45,
    ielts: p.ielts || 7.0,
    budgetPkrLakhs: p.budgetPkrLakhs || 95,
    intake: p.intake || 'September 2027',
  });

  const handleSave = async (e) => {
    e.preventDefault();
    await api.updateProfile({
      ...form,
      cgpa: Number(form.cgpa),
      ielts: Number(form.ielts),
      budgetPkrLakhs: Number(form.budgetPkrLakhs),
    });
    await refresh();
    showToast('Academic profile saved — AI counselor & recommender updated!');
    navigate('/app/recommender');
  };

  return (
    <div className="min-h-screen flex flex-col ae-geo-bg">
      <PublicHeader />
      <div className="flex-1 flex items-center justify-center p-4 py-12">
        <form onSubmit={handleSave} className="ae-card w-full max-w-2xl p-8 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ocean)' }}>
              Step 2 · Smart Academic Profile
            </span>
            <h1 className="text-2xl font-extrabold mt-1">Your Study-Abroad Plans</h1>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold">Destination</span>
              <select
                value={form.destination}
                onChange={(e) => setForm({ ...form, destination: e.target.value })}
                className="w-full rounded-xl border px-3 py-2.5 text-sm"
                style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
              >
                <option value="UK">United Kingdom</option>
                <option value="Canada">Canada</option>
                <option value="Australia">Australia</option>
                <option value="Germany">Germany</option>
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-bold">Degree Level</span>
              <select
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
                className="w-full rounded-xl border px-3 py-2.5 text-sm"
                style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
              >
                <option value="Masters">Master’s (MS / MSc)</option>
                <option value="Bachelors">Bachelor’s (BS / BSc)</option>
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-bold">CGPA (out of 4.0)</span>
              <input
                type="number"
                step="0.05"
                min="1.5"
                max="4.0"
                value={form.cgpa}
                onChange={(e) => setForm({ ...form, cgpa: e.target.value })}
                className="w-full rounded-xl border px-3 py-2.5 text-sm"
                style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-bold">IELTS Overall Score</span>
              <input
                type="number"
                step="0.5"
                min="5.0"
                max="9.0"
                value={form.ielts}
                onChange={(e) => setForm({ ...form, ielts: e.target.value })}
                className="w-full rounded-xl border px-3 py-2.5 text-sm"
                style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-bold">Annual Tuition Budget (PKR Lakhs)</span>
              <input
                type="number"
                value={form.budgetPkrLakhs}
                onChange={(e) => setForm({ ...form, budgetPkrLakhs: e.target.value })}
                className="w-full rounded-xl border px-3 py-2.5 text-sm"
                style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-bold">Target Intake</span>
              <input
                type="text"
                value={form.intake}
                onChange={(e) => setForm({ ...form, intake: e.target.value })}
                className="w-full rounded-xl border px-3 py-2.5 text-sm"
                style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
              />
            </label>
          </div>
          <button type="submit" className="ae-cta-gold w-full rounded-xl py-3 text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-2">
            <span>Save &amp; Compute Safe / Target / Reach Matches</span>
            <FontAwesomeIcon icon={faArrowRight} />
          </button>
        </form>
      </div>
    </div>
  );
}

export function MentorApply() {
  const { showToast, refresh } = useApp();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [form, setForm] = useState({
    name: '',
    university: '',
    country: 'UK',
    city: '',
    program: 'MSc Computer Science',
    pricePkr: '3500',
    bio: '',
  });

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      showToast('Please select an image smaller than 3 MB.', 'danger');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setAvatarUrl(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.applyMentor({
        ...form,
        pricePkr: Number(form.pricePkr) || 3500,
        avatarUrl,
      });
      await refresh();
      setSubmitted(true);
      showToast('Mentor application & profile photo submitted to Admin Verification Queue!');
    } catch (err) {
      showToast(err.message, 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col ae-geo-bg">
      <PublicHeader />
      <div className="max-w-3xl mx-auto w-full px-4 py-12">
        <div className="ae-card p-6 sm:p-8 space-y-5">
          <h1 className="text-2xl font-extrabold">Apply as a Verified Mentor</h1>
          <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>
            Studying or graduated from a verified university in UK, Canada, Australia, or Germany? Upload your profile picture and enrolment proof — once approved by Admin, your profile and photo go live automatically.
          </p>
          {submitted ? (
            <div className="rounded-xl p-5 space-y-3" style={{ background: 'var(--success-soft)', color: 'var(--success-ink)' }}>
              <div className="flex items-center gap-3">
                {avatarUrl && (
                  <img src={avatarUrl} alt={form.name} className="h-14 w-14 shrink-0 aspect-square rounded-full object-cover border" style={{ borderColor: 'var(--line)' }} />
                )}
                <div>
                  <div className="font-bold">Application queued for Admin OCR Verification!</div>
                  <p className="text-xs">Approve it inside <strong>Admin Console → Mentor OCR Queue</strong> to see your profile photo appear live on Find Mentors.</p>
                </div>
              </div>
              <Link to="/app/admin" className="inline-flex ae-cta-gold rounded-lg px-4 py-2 text-xs font-bold no-underline">
                Open Admin Verification Queue
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Profile Picture Upload with Live Circular Preview */}
              <div className="flex flex-wrap items-center gap-4 rounded-xl border p-4" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}>
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Profile preview"
                    className="h-16 w-16 shrink-0 aspect-square rounded-full object-cover border-2"
                    style={{ borderColor: 'var(--brand)' }}
                  />
                ) : (
                  <span
                    className="grid h-16 w-16 shrink-0 place-items-center rounded-full text-xs font-bold text-white"
                    style={{ background: 'var(--brand)' }}
                  >
                    Photo
                  </span>
                )}
                <div className="space-y-1.5 flex-1 min-w-[200px]">
                  <div className="text-xs font-bold">Profile Picture (shown on Mentor Card &amp; Profile)</div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="block w-full text-xs file:me-3 file:rounded-lg file:border-0 file:bg-[var(--brand)] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Full Name"
                  className="rounded-xl border px-3.5 py-2.5 text-sm"
                  style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
                />
                <input
                  required
                  value={form.university}
                  onChange={(e) => setForm({ ...form, university: e.target.value })}
                  placeholder="Current University (e.g. TU Berlin)"
                  className="rounded-xl border px-3.5 py-2.5 text-sm"
                  style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
                />
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <select
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  className="rounded-xl border px-3.5 py-2.5 text-sm"
                  style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
                >
                  <option value="UK">United Kingdom</option>
                  <option value="Canada">Canada</option>
                  <option value="Australia">Australia</option>
                  <option value="Germany">Germany</option>
                </select>
                <input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="City (e.g. Berlin)"
                  className="rounded-xl border px-3.5 py-2.5 text-sm"
                  style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
                />
                <input
                  required
                  type="number"
                  value={form.pricePkr}
                  onChange={(e) => setForm({ ...form, pricePkr: e.target.value })}
                  placeholder="Rate (PKR)"
                  className="rounded-xl border px-3.5 py-2.5 text-sm"
                  style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
                />
              </div>
              <input
                value={form.program}
                onChange={(e) => setForm({ ...form, program: e.target.value })}
                placeholder="Degree Program (e.g. MSc Computer Science)"
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
              />
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Short bio about your admission, scholarship, and how you can help Pakistani students..."
                className="w-full rounded-xl border p-3 text-sm"
                style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
              />
              <div className="rounded-xl border border-dashed p-4 text-xs" style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)' }}>
                Proof Document (University Enrolment Letter / BRP / Study Permit / CoE) — Tesseract OCR extracts university &amp; validity dates for admin review.
              </div>
              <button type="submit" disabled={submitting} className="ae-cta-gold rounded-xl px-6 py-3 text-sm font-bold cursor-pointer">
                {submitting ? 'Submitting...' : 'Submit for Verification'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
