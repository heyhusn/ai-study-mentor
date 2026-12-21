import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faListCheck, faLock, faFileLines, faPlus, faCheck } from '@fortawesome/free-solid-svg-icons';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { Badge } from '../../components/ui/Primitives';

export function Checklist() {
  const { data, refresh, showToast } = useApp();
  const items = data?.checklistItems || [];
  const [newTask, setNewTask] = useState('');
  const [sopDraft, setSopDraft] = useState(
    'My Bachelor degree in Computer Science with 3.45 CGPA and final-year NLP project sparked my goal to pursue MSc Data Science in the UK and contribute to trustworthy AI systems in Pakistan.'
  );
  const [sopReview, setSopReview] = useState(null);

  const toggleItem = async (item) => {
    await api.toggleChecklist(item.id, !item.done);
    await refresh();
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    await api.addChecklist({ title: newTask.trim(), stage: 'Personal Tasks' });
    setNewTask('');
    await refresh();
    showToast('Checklist item added!');
  };

  const runSopReview = async () => {
    const res = await api.reviewSop(sopDraft, data?.studentProfile?.destination || 'UK');
    setSopReview(res);
  };

  const doneCount = items.filter((i) => i.done).length;

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-5">
        <div className="ae-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <FontAwesomeIcon icon={faListCheck} style={{ color: 'var(--ocean)' }} />
              <h2 className="text-base font-extrabold">Admission &amp; Visa Roadmap</h2>
            </div>
            <Badge tone="ocean">
              {doneCount}/{items.length} Completed
            </Badge>
          </div>

          <div className="space-y-2.5">
            {items.map((item) => (
              <label
                key={item.id}
                className="flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition"
                style={{
                  borderColor: item.done ? 'var(--success)' : 'var(--line)',
                  background: item.done ? 'var(--success-soft)' : 'var(--surface)',
                }}
              >
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => toggleItem(item)}
                  className="mt-1 h-4 w-4 accent-[var(--brand)]"
                />
                <div className="flex-1 min-w-0">
                  <div className={`text-sm font-semibold ${item.done ? 'line-through opacity-75' : ''}`}>
                    {item.title}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                    {item.stage} · Due {item.due} · Source: {item.verifiedSource}
                  </div>
                </div>
              </label>
            ))}
          </div>

          <form onSubmit={handleAdd} className="flex gap-2 pt-2">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Add custom deadline or document step..."
              className="flex-1 rounded-xl border px-3.5 py-2 text-sm"
              style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
            />
            <button type="submit" className="ae-cta-gold rounded-xl px-4 py-2 text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
              <FontAwesomeIcon icon={faPlus} /> Add
            </button>
          </form>
        </div>

        {/* Encrypted Document Vault */}
        <div className="ae-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FontAwesomeIcon icon={faLock} style={{ color: 'var(--gold-ink)' }} />
              <h3 className="text-sm font-extrabold">Encrypted Document Vault (AES-256)</h3>
            </div>
            <Badge tone="gold">Owner-only access</Badge>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            {[
              { name: 'HEC_Transcript_Attested.pdf', expiry: 'No expiry · Verified' },
              { name: 'IELTS_Academic_TRF_7.0.pdf', expiry: 'Valid until Nov 2028' },
              { name: 'Passport_Bio_Page.pdf', expiry: 'Expires Aug 2030' },
              { name: 'Bank_Statement_28Day.pdf', expiry: 'Upload before CAS' },
            ].map((doc) => (
              <div key={doc.name} className="rounded-xl border p-3 flex items-center justify-between" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}>
                <div>
                  <div className="font-bold truncate">{doc.name}</div>
                  <div style={{ color: 'var(--ink-muted)' }}>{doc.expiry}</div>
                </div>
                <FontAwesomeIcon icon={faCheck} style={{ color: 'var(--success)' }} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI SOP Rubric Reviewer */}
      <div className="lg:col-span-5 ae-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <FontAwesomeIcon icon={faFileLines} style={{ color: 'var(--ocean)' }} />
          <h2 className="text-base font-extrabold">AI SOP / CV Rubric Reviewer</h2>
        </div>
        <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
          Provides rubric-based academic feedback only (strictly no ghostwriting per FYP ethics policy).
        </p>
        <textarea
          rows={6}
          value={sopDraft}
          onChange={(e) => setSopDraft(e.target.value)}
          className="w-full rounded-xl border p-3 text-sm leading-relaxed"
          style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
        />
        <button type="button" onClick={runSopReview} className="ae-cta-gold w-full rounded-xl py-2.5 text-sm font-bold cursor-pointer">
          Run Rubric Feedback
        </button>

        {sopReview && (
          <div className="rounded-xl border p-4 space-y-3 text-xs" style={{ borderColor: 'var(--ocean)', background: 'var(--surface)' }}>
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-sm">Rubric Score: {sopReview.rubricScore}/100</span>
              <Badge tone="ocean">{sopReview.wordCount} words</Badge>
            </div>
            <div>
              <strong className="block mb-1" style={{ color: 'var(--success-ink)' }}>Strengths:</strong>
              <ul className="list-disc ms-4 space-y-1">
                {sopReview.strengths.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
            <div>
              <strong className="block mb-1" style={{ color: 'var(--warning-ink)' }}>Actionable Improvements:</strong>
              <ul className="list-disc ms-4 space-y-1">
                {sopReview.improvements.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
