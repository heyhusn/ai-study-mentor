import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faReceipt, faBell, faRotateLeft, faSave } from '@fortawesome/free-solid-svg-icons';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { Badge } from '../../components/ui/Primitives';

export function Billing() {
  const { data } = useApp();
  const ledger = data?.escrowLedger || [];

  return (
    <div className="space-y-5">
      <div className="ae-card p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FontAwesomeIcon icon={faReceipt} style={{ color: 'var(--ocean)' }} />
          <div>
            <h2 className="text-lg font-extrabold">Double-Entry Escrow Ledger &amp; Receipts</h2>
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              Immutable sandbox transaction history (student hold → mentor net + 12% commission / refund).
            </p>
          </div>
        </div>
        <Badge tone="gold">Sandbox Mode</Badge>
      </div>

      <div className="ae-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead>
              <tr className="border-b uppercase text-[11px]" style={{ borderColor: 'var(--line)', background: 'var(--surface-sunken)', color: 'var(--ink-muted)' }}>
                <th className="p-3.5">Entry ID</th>
                <th className="p-3.5">Booking / Escrow Ref</th>
                <th className="p-3.5">Debit Account</th>
                <th className="p-3.5">Credit Account</th>
                <th className="p-3.5">Type</th>
                <th className="p-3.5">Amount</th>
              </tr>
            </thead>
            <tbody>
              {ledger.map((e) => (
                <tr key={e.id} className="border-b" style={{ borderColor: 'var(--line)' }}>
                  <td className="p-3.5 font-bold ae-tnum">{e.id}</td>
                  <td className="p-3.5 ae-tnum">{e.bookingId} · {e.escrowRef}</td>
                  <td className="p-3.5">{e.debitAccount}</td>
                  <td className="p-3.5">{e.creditAccount}</td>
                  <td className="p-3.5"><Badge tone="ocean">{e.type}</Badge></td>
                  <td className="p-3.5 font-extrabold ae-tnum">PKR {e.amountPkr.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function Notifications() {
  const { data } = useApp();
  const list = data?.notifications || [];

  return (
    <div className="ae-card p-6 space-y-4">
      <div className="flex items-center gap-2">
        <FontAwesomeIcon icon={faBell} style={{ color: 'var(--ocean)' }} />
        <h2 className="text-lg font-extrabold">Notifications</h2>
      </div>
      <div className="space-y-3">
        {list.map((n) => (
          <div key={n.id} className="rounded-xl border p-4 flex items-start justify-between gap-3" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}>
            <div>
              <div className="text-sm font-bold">{n.title}</div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>{n.body}</div>
            </div>
            <span className="text-xs whitespace-nowrap" style={{ color: 'var(--ink-muted)' }}>{n.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Settings() {
  const { data, refresh, showToast } = useApp();
  const p = data?.studentProfile || {};
  const [form, setForm] = useState({
    name: p.name || 'Sara Khan',
    destination: p.destination || 'UK',
    level: p.level || 'Masters',
    field: p.field || 'Computer Science',
    cgpa: p.cgpa || 3.45,
    ielts: p.ielts || 7.0,
    budgetPkrLakhs: p.budgetPkrLakhs || 95,
  });

  const save = async (e) => {
    e.preventDefault();
    await api.updateProfile({
      ...form,
      cgpa: Number(form.cgpa),
      ielts: Number(form.ielts),
      budgetPkrLakhs: Number(form.budgetPkrLakhs),
    });
    await refresh();
    showToast('Profile settings saved!');
  };

  const resetDemo = async () => {
    await api.resetDemo();
    await refresh();
    showToast('Demo database reset to initial FYP seed state.');
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <form onSubmit={save} className="lg:col-span-7 ae-card p-6 space-y-4">
        <h2 className="text-lg font-extrabold">Student Profile &amp; Preferences</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block space-y-1 text-xs">
            <span className="font-bold">Full Name</span>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }} />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-bold">Target Country</span>
            <select value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}>
              <option value="UK">UK</option>
              <option value="Canada">Canada</option>
              <option value="Australia">Australia</option>
              <option value="Germany">Germany</option>
            </select>
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-bold">CGPA</span>
            <input type="number" step="0.05" value={form.cgpa} onChange={(e) => setForm({ ...form, cgpa: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }} />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-bold">IELTS</span>
            <input type="number" step="0.5" value={form.ielts} onChange={(e) => setForm({ ...form, ielts: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }} />
          </label>
        </div>
        <button type="submit" className="ae-cta-gold rounded-xl px-5 py-2.5 text-sm font-bold cursor-pointer inline-flex items-center gap-2">
          <FontAwesomeIcon icon={faSave} /> Save Changes
        </button>
      </form>

      <div className="lg:col-span-5 ae-card p-6 space-y-4">
        <h3 className="text-base font-extrabold">Demo Data Controls</h3>
        <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
          All bookings, chat messages, checklist items, and admin approvals persist in the Node.js JSON store. Reset anytime before a live FYP evaluation demo.
        </p>
        <button
          type="button"
          onClick={resetDemo}
          className="rounded-xl border px-4 py-2.5 text-xs font-bold cursor-pointer inline-flex items-center gap-2"
          style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
        >
          <FontAwesomeIcon icon={faRotateLeft} /> Reset Demo Database
        </button>
      </div>
    </div>
  );
}
