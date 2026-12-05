'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, UserCheck, X } from 'lucide-react';
import { InstallationJob, InstallerRecord } from '@/lib/types';

export function EngineerAllocationDialog({
  open,
  job,
  installers,
  allJobs,
  onClose,
  onAllocate,
}: {
  open: boolean;
  job: InstallationJob | null;
  installers: InstallerRecord[];
  allJobs: InstallationJob[];
  onClose: () => void;
  onAllocate: (jobId: string, installerName: string, slot?: string) => Promise<void>;
}) {
  const [selectedInstaller, setSelectedInstaller] = useState('');
  const [slotInput, setSlotInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (open && job) {
      setSelectedInstaller(job.installer && job.installer !== 'Unassigned' ? job.installer : '');
      setSlotInput(job.slot || '');
      setErrorMsg('');
    }
  }, [open, job]);

  if (!open || !job) return null;

  const targetDate = (slotInput || job.slot || '').split(/\s+/)[0] || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!selectedInstaller.trim()) {
      setErrorMsg('Please select an engineer to assign.');
      return;
    }
    setBusy(true);
    try {
      await onAllocate(job.id, selectedInstaller.trim(), slotInput.trim() || undefined);
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to allocate engineer.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Allocate Engineer">
      <div className="fixed inset-0 bg-slate-900/40" onClick={() => !busy && onClose()} aria-hidden="true" />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-xl p-5 space-y-4 text-sm"
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#0B1220]">Allocate Installation Engineer</h2>
            <p className="text-xs text-slate-500 mt-0.5 font-mono">
              {job.id} • {job.customerName} ({job.vehicleReg})
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close allocation dialog" className="p-1 text-slate-500 hover:bg-slate-100 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs space-y-1">
          <div>
            <span className="text-slate-500">Product:</span>{' '}
            <strong className="text-[#0B1220]">{job.productName}</strong>
          </div>
          <div>
            <span className="text-slate-500">Location:</span>{' '}
            <span className="text-slate-800">{job.location || '—'}</span>
          </div>
        </div>

        <div>
          <label htmlFor="alloc-slot" className="block text-xs font-medium text-slate-700 mb-1">
            Appointment Slot (YYYY-MM-DD HH:MM)
          </label>
          <input
            id="alloc-slot"
            type="text"
            value={slotInput}
            onChange={(e) => setSlotInput(e.target.value)}
            placeholder="2027-08-15 09:00"
            className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs"
          />
        </div>

        <div>
          <label htmlFor="alloc-engineer" className="block text-xs font-medium text-slate-700 mb-1">
            Select Engineer
          </label>
          <select
            id="alloc-engineer"
            value={selectedInstaller}
            onChange={(e) => setSelectedInstaller(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white text-sm"
          >
            <option value="">-- Choose active engineer --</option>
            {installers.map((inst) => {
              const assignedOnDay = targetDate
                ? allJobs.filter(
                    (j) =>
                      j.id !== job.id &&
                      j.installer === inst.name &&
                      j.status !== 'CANCELLED' &&
                      (j.slot || '').startsWith(targetDate),
                  ).length
                : 0;
              return (
                <option key={inst.id} value={inst.name} disabled={!inst.active}>
                  {inst.name} ({inst.region || 'UK'}) — {assignedOnDay}/{inst.dailyCapacity} jobs
                  {!inst.active ? ' [Inactive]' : ''}
                </option>
              );
            })}
          </select>
        </div>

        {errorMsg && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
            <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="px-3.5 py-2 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            <UserCheck className="w-4 h-4" />
            {busy ? 'Allocating...' : 'Confirm Allocation'}
          </button>
        </div>
      </form>
    </div>
  );
}
