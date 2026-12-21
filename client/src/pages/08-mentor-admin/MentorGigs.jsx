import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faCamera, faImages, faXmark, faStar, faPen, faTrash } from '@fortawesome/free-solid-svg-icons';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { Badge, VerifiedBadge } from '../../components/ui/Primitives';
import { GigCard, MentorAvatar } from '../../components/ui/GigCard';
import { fileToJpegDataUrl, MAX_GIG_PHOTOS } from '../../utils/images';

// Fallback only; the live list comes from the server so both sides always agree.
const FALLBACK_CATEGORIES = ['Profile Strategy', 'SOP & CV', 'Interview Prep', 'Research & Funding', 'Visa & Permit', 'Housing & Budget'];
const DURATIONS = ['30 min', '45 min', '60 min', 'Written + 20 min call', 'Written review only'];

const fieldStyle = { borderColor: 'var(--line)', background: 'var(--surface)', color: 'var(--ink)' };

function GigEditor({ mentorId, gig, onClose, onSaved }) {
  const { refresh, showToast } = useApp();
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [title, setTitle] = useState(gig?.title || '');
  const [category, setCategory] = useState(gig?.category || FALLBACK_CATEGORIES[0]);
  const [description, setDescription] = useState(gig?.description || '');
  const [pricePkr, setPricePkr] = useState(gig?.pricePkr || 3500);
  const [duration, setDuration] = useState(gig?.duration || '45 min');
  const [photos, setPhotos] = useState((gig?.images || []).map((src, i) => ({ key: `old-${i}`, src })));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fileInput = useRef(null);
  const root = useRef(null);

  useEffect(() => {
    api.gigCategories().then((list) => Array.isArray(list) && list.length && setCategories(list)).catch(() => {});
    root.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const durations = DURATIONS.includes(duration) ? DURATIONS : [duration, ...DURATIONS];

  const addFiles = async (fileList) => {
    const room = MAX_GIG_PHOTOS - photos.length;
    const files = Array.from(fileList || []).slice(0, Math.max(room, 0));
    if (!files.length) {
      setError(`You can add up to ${MAX_GIG_PHOTOS} photos.`);
      return;
    }
    setError('');
    try {
      const added = await Promise.all(files.map(async (f) => ({ key: `new-${Date.now()}-${f.name}`, src: await fileToJpegDataUrl(f) })));
      setPhotos((prev) => [...prev, ...added]);
    } catch (err) {
      setError(err.message);
    }
    if (fileInput.current) fileInput.current.value = '';
  };

  const makeCover = (key) =>
    setPhotos((prev) => {
      const hit = prev.find((p) => p.key === key);
      return hit ? [hit, ...prev.filter((p) => p.key !== key)] : prev;
    });

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (title.trim().length < 8) return setError('Give your gig a title of at least 8 characters.');
    if (description.trim().length < 20) return setError('Describe what the student gets in at least 20 characters.');
    if (!photos.length) return setError('Add at least one photo so students can see your gig.');
    setBusy(true);
    try {
      const body = { title, category, description, duration, pricePkr: Number(pricePkr), images: photos.map((p) => p.src) };
      if (gig) await api.updateGig(mentorId, gig.id, body);
      else await api.createGig(mentorId, body);
      await refresh();
      showToast(gig ? 'Gig updated' : 'Gig published');
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form ref={root} onSubmit={submit} className="ae-card p-5 sm:p-6 space-y-5 scroll-mt-20">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-extrabold">{gig ? 'Edit gig' : 'Create a new gig'}</h3>
        <button type="button" onClick={onClose} aria-label="Close editor" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border cursor-pointer" style={{ borderColor: 'var(--line)' }}>
          <FontAwesomeIcon icon={faXmark} />
        </button>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold">Photos ({photos.length}/{MAX_GIG_PHOTOS})</span>
          <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>First photo is your cover</span>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
          {photos.map((p, i) => (
            <div key={p.key} className="relative overflow-hidden rounded-xl border" style={{ borderColor: 'var(--line)', aspectRatio: '4 / 3' }}>
              <img src={p.src} alt={`Gig photo ${i + 1}`} className="h-full w-full object-cover" />
              {i === 0 ? (
                <span className="absolute left-1.5 top-1.5 rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold" style={{ color: 'var(--brand)' }}>Cover</span>
              ) : (
                <button type="button" onClick={() => makeCover(p.key)} className="ae-no-hover absolute left-1.5 top-1.5 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold cursor-pointer" style={{ color: 'var(--brand)' }} title="Make this the cover photo">
                  <FontAwesomeIcon icon={faStar} className="me-1" />Cover
                </button>
              )}
              <button type="button" onClick={() => setPhotos((prev) => prev.filter((x) => x.key !== p.key))} aria-label={`Remove photo ${i + 1}`} className="ae-no-hover absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-white cursor-pointer">
                <FontAwesomeIcon icon={faXmark} className="text-[11px]" />
              </button>
            </div>
          ))}
          {photos.length < MAX_GIG_PHOTOS && (
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="grid place-items-center rounded-xl border-2 border-dashed text-xs font-bold cursor-pointer"
              style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)', aspectRatio: '4 / 3' }}
            >
              <span className="flex flex-col items-center gap-1.5">
                <FontAwesomeIcon icon={faImages} className="text-lg" />
                Add photos
              </span>
            </button>
          )}
        </div>
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => addFiles(e.target.files)} />
      </div>

      <label className="block space-y-1.5">
        <span className="flex justify-between text-xs font-bold">Gig title <span style={{ color: 'var(--ink-muted)' }}>{title.length}/90</span></span>
        <input value={title} maxLength={90} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. I will review your UK SOP line by line" className="w-full rounded-xl border px-3 py-2.5 text-sm" style={fieldStyle} />
      </label>

      <div className="grid sm:grid-cols-3 gap-3">
        <label className="block space-y-1.5">
          <span className="text-xs font-bold">Category</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-xl border px-3 py-2.5 text-sm" style={fieldStyle}>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-bold">Price (PKR)</span>
          <input type="number" min="500" max="50000" step="100" value={pricePkr} onChange={(e) => setPricePkr(e.target.value)} className="w-full rounded-xl border px-3 py-2.5 text-sm ae-tnum" style={fieldStyle} />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-bold">Session length</span>
          <select value={duration} onChange={(e) => setDuration(e.target.value)} className="w-full rounded-xl border px-3 py-2.5 text-sm" style={fieldStyle}>
            {durations.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
      </div>

      <label className="block space-y-1.5">
        <span className="flex justify-between text-xs font-bold">What the student gets <span style={{ color: 'var(--ink-muted)' }}>{description.length}/1200</span></span>
        <textarea value={description} maxLength={1200} rows={4} onChange={(e) => setDescription(e.target.value)} placeholder="Explain what you will review, what they should bring, and what they walk away with." className="w-full rounded-xl border px-3 py-2.5 text-sm leading-relaxed" style={fieldStyle} />
      </label>

      {error && <p role="alert" className="text-xs font-bold" style={{ color: 'var(--danger)' }}>{error}</p>}

      <div className="flex flex-wrap gap-2.5">
        <button type="submit" disabled={busy} className="ae-cta-gold rounded-xl px-5 py-2.5 text-sm font-bold cursor-pointer disabled:opacity-60">
          {busy ? 'Saving…' : gig ? 'Save changes' : 'Publish gig'}
        </button>
        <button type="button" onClick={onClose} className="rounded-xl border px-5 py-2.5 text-sm font-bold cursor-pointer" style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export function MentorGigs() {
  const { data, refresh, showToast } = useApp();
  const mentor = data?.mentors?.find((m) => m.id === data?.currentMentorId);
  const [editor, setEditor] = useState(null); // null | { gig? }
  const [confirmId, setConfirmId] = useState(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const avatarInput = useRef(null);

  if (!mentor) return null;
  const gigs = mentor.services || [];

  const changeAvatar = async (file) => {
    if (!file) return;
    setAvatarBusy(true);
    try {
      const image = await fileToJpegDataUrl(file, { maxSide: 600 });
      await api.setMentorAvatar(mentor.id, image);
      await refresh();
      showToast('Profile photo updated');
    } catch (err) {
      showToast(err.message, 'danger');
    } finally {
      setAvatarBusy(false);
      if (avatarInput.current) avatarInput.current.value = '';
    }
  };

  const removeGig = async (gig) => {
    try {
      await api.deleteGig(mentor.id, gig.id);
      await refresh();
      showToast('Gig deleted');
    } catch (err) {
      showToast(err.message, 'danger');
    } finally {
      setConfirmId(null);
    }
  };

  return (
    <div className="space-y-6 min-w-0">
      <div className="ae-card p-5 sm:p-6 flex flex-wrap items-center gap-4">
        <MentorAvatar mentor={mentor} size={88} />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-extrabold">{mentor.name}</h2>
            <VerifiedBadge />
          </div>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>{mentor.program} · {mentor.university}</p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Badge tone="navy">{gigs.length} live {gigs.length === 1 ? 'gig' : 'gigs'}</Badge>
            <button type="button" disabled={avatarBusy} onClick={() => avatarInput.current?.click()} className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold cursor-pointer" style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}>
              <FontAwesomeIcon icon={faCamera} /> {avatarBusy ? 'Uploading…' : mentor.avatarImage ? 'Change profile photo' : 'Add profile photo'}
            </button>
            <input ref={avatarInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => changeAvatar(e.target.files?.[0])} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold">Your gigs</h3>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>Students see these in Find Mentors, with your profile photo on the corner of each cover.</p>
        </div>
        {!editor && (
          <button type="button" onClick={() => setEditor({})} className="ae-cta-gold inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold cursor-pointer">
            <FontAwesomeIcon icon={faPlus} /> Create a gig
          </button>
        )}
      </div>

      {editor && (
        <GigEditor key={editor.gig?.id || 'new'} mentorId={mentor.id} gig={editor.gig} onClose={() => setEditor(null)} onSaved={() => setEditor(null)} />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
        {gigs.map((gig) => (
          <GigCard
            key={gig.id}
            gig={gig}
            mentor={mentor}
            actions={
              confirmId === gig.id ? (
                <span className="inline-flex items-center gap-2 text-xs font-bold">
                  Delete?
                  <button type="button" onClick={() => removeGig(gig)} className="rounded-lg border px-2.5 py-1 cursor-pointer" style={{ borderColor: 'var(--line)', color: 'var(--danger)' }}>Yes</button>
                  <button type="button" onClick={() => setConfirmId(null)} className="rounded-lg border px-2.5 py-1 cursor-pointer" style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}>No</button>
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 text-xs font-bold">
                  <button type="button" onClick={() => setEditor({ gig })} className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 cursor-pointer" style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}>
                    <FontAwesomeIcon icon={faPen} /> Edit
                  </button>
                  <button type="button" onClick={() => setConfirmId(gig.id)} aria-label={`Delete ${gig.title}`} className="inline-flex items-center rounded-lg border px-2.5 py-1 cursor-pointer" style={{ borderColor: 'var(--line)', color: 'var(--danger)' }}>
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                </span>
              )
            }
          />
        ))}
      </div>
    </div>
  );
}
