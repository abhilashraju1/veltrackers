'use client';

import React, { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  MapPin,
  PenTool,
  Play,
  RefreshCw,
} from 'lucide-react';
import { CrmOverview, InstallationJob, StaffUser } from '@/lib/types';
import {
  ActivityTimeline,
  ConfirmDialog,
  DetailDrawer,
  EmptyState,
  ErrorBanner,
  MetricCard,
  PageHeader,
  StatusBadge,
  TimelineEvent,
} from '@/components/ui/AdminUI';

export function InstallerWorkspaceModule({
  user,
  crm,
  refreshing,
  onRefresh,
  onUpdateStatus,
  onFinishInstallation,
}: {
  user: StaffUser;
  crm: CrmOverview;
  refreshing: boolean;
  onRefresh: () => void;
  onUpdateStatus: (jobId: string, status: string) => Promise<void>;
  onFinishInstallation: (jobId: string) => Promise<void>;
}) {
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETE'>('ALL');
  const [selectedJob, setSelectedJob] = useState<InstallationJob | null>(null);
  const [finishTarget, setFinishTarget] = useState<InstallationJob | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const jobs = crm.installations;

  const stats = useMemo(() => {
    const active = jobs.filter((j) => j.status === 'IN_PROGRESS').length;
    const assigned = jobs.filter((j) => j.status === 'ASSIGNED' || j.status === 'NEW').length;
    const completed = jobs.filter((j) => j.status === 'COMPLETE').length;
    return { total: jobs.length, active, assigned, completed };
  }, [jobs]);

  const filtered = useMemo(() => {
    return jobs.filter((j) => {
      if (statusFilter === 'ALL') return true;
      return j.status === statusFilter;
    });
  }, [jobs, statusFilter]);

  const handleStart = async (job: InstallationJob) => {
    setErrorMsg('');
    setSuccessMsg('');
    setBusyId(job.id);
    try {
      await onUpdateStatus(job.id, 'IN_PROGRESS');
      setSuccessMsg(`Job ${job.id} marked IN_PROGRESS.`);
      if (selectedJob?.id === job.id) {
        setSelectedJob({ ...selectedJob, status: 'IN_PROGRESS' });
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to update job status.');
    } finally {
      setBusyId(null);
    }
  };

  const buildTimeline = (job: InstallationJob): TimelineEvent[] => {
    const events: TimelineEvent[] = [
      {
        id: 'assigned',
        title: `Assigned to ${job.installer || user.name}`,
        detail: `${job.productName} • ${job.vehicleReg}`,
        timestamp: job.slot || null,
      },
    ];
    if (job.status === 'IN_PROGRESS' || job.status === 'COMPLETE') {
      events.push({
        id: 'started',
        title: 'Installation In Progress',
        detail: 'Engineer started installation',
        timestamp: null,
      });
    }
    if (job.status === 'COMPLETE') {
      events.push({
        id: 'completed',
        title: 'Installation Completed',
        detail: 'Job marked COMPLETE',
        timestamp: null,
      });
    }
    return events;
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Installer Field Workspace"
        subtitle={`Signed in as ${user.name} — showing only jobs assigned to your account.`}
        breadcrumbs={['Operations', 'My Assigned Jobs']}
        actions={
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 min-h-[40px]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh Jobs
          </button>
        }
      />

      {errorMsg && <ErrorBanner message={errorMsg} onDismiss={() => setErrorMsg('')} />}
      {successMsg && (
        <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {successMsg}
        </div>
      )}

      {/* Mobile-first Summary Cards */}
      <section aria-label="Installer summary" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard label="Assigned Total" value={stats.total} tone="primary" onClick={() => setStatusFilter('ALL')} />
        <MetricCard label="Ready to Start" value={stats.assigned} tone="neutral" onClick={() => setStatusFilter('ASSIGNED')} />
        <MetricCard label="In Progress" value={stats.active} tone="warning" onClick={() => setStatusFilter('IN_PROGRESS')} />
        <MetricCard label="Completed" value={stats.completed} tone="success" onClick={() => setStatusFilter('COMPLETE')} />
      </section>

      {/* Status Filter Pills (Large Touch Targets) */}
      <div className="flex flex-wrap gap-2">
        {(['ALL', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETE'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium border min-h-[40px] ${
              statusFilter === st
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {st.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {/* Assigned Job Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No assigned jobs in this view"
          description="Only installations assigned to your installer account appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((job) => (
            <article key={job.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-xs text-slate-500">{job.id}</span>
                  <h2 className="text-base font-semibold text-[#0B1220] mt-0.5">{job.customerName}</h2>
                </div>
                <StatusBadge status={job.status} />
              </div>

              <div className="space-y-1.5 text-sm text-slate-700">
                <div className="font-medium text-[#0B1220]">{job.productName}</div>
                <div className="font-mono text-xs text-slate-600">Vehicle Reg: {job.vehicleReg}</div>
                <div className="flex items-center gap-1.5 text-xs text-slate-600">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{job.slot || 'Slot TBD'}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{job.location || 'Location pending'}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedJob(job)}
                  className="flex-1 min-h-[44px] px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Job Details
                </button>
                {(job.status === 'NEW' || job.status === 'ASSIGNED') && (
                  <button
                    type="button"
                    disabled={busyId === job.id}
                    onClick={() => handleStart(job)}
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Start Job
                  </button>
                )}
                {job.status === 'IN_PROGRESS' && (
                  <button
                    type="button"
                    disabled={busyId === job.id}
                    onClick={() => setFinishTarget(job)}
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800 disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Complete Job
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Job Details & Disabled-by-Default Evidence Previews */}
      <DetailDrawer
        open={Boolean(selectedJob)}
        title={selectedJob ? `Job ${selectedJob.id}` : ''}
        subtitle={selectedJob ? `${selectedJob.customerName} • ${selectedJob.vehicleReg}` : undefined}
        onClose={() => setSelectedJob(null)}
        footer={
          selectedJob && selectedJob.status !== 'COMPLETE' && selectedJob.status !== 'CANCELLED' ? (
            <>
              {(selectedJob.status === 'NEW' || selectedJob.status === 'ASSIGNED') && (
                <button
                  type="button"
                  disabled={busyId === selectedJob.id}
                  onClick={() => handleStart(selectedJob)}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
                >
                  <Play className="w-4 h-4" />
                  Start Installation
                </button>
              )}
              <button
                type="button"
                disabled={busyId === selectedJob.id}
                onClick={() => setFinishTarget(selectedJob)}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800"
              >
                <CheckCircle2 className="w-4 h-4" />
                Complete Job
              </button>
            </>
          ) : null
        }
      >
        {selectedJob && (
          <div className="space-y-5 text-sm">
            <StatusBadge status={selectedJob.status} />

            <dl className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs">
              <div>
                <dt className="text-slate-500">Customer</dt>
                <dd className="font-medium text-[#0B1220] mt-0.5">{selectedJob.customerName}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Vehicle Reg</dt>
                <dd className="font-mono text-slate-900 mt-0.5">{selectedJob.vehicleReg}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-500">Product</dt>
                <dd className="font-medium text-[#0B1220] mt-0.5">{selectedJob.productName}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Appointment</dt>
                <dd className="font-mono text-slate-800 mt-0.5">{selectedJob.slot || '—'}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Location</dt>
                <dd className="text-slate-800 mt-0.5">{selectedJob.location || '—'}</dd>
              </div>
            </dl>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Job Status Timeline
              </h3>
              <ActivityTimeline events={buildTimeline(selectedJob)} />
            </div>

            {/* Disabled-by-default Optional Evidence Previews (VEL.12D D.3-D.5) */}
            <div className="border-t border-slate-200 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Optional Field Evidence (Preview Only)
                </h3>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                  Pending Approval
                </span>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 opacity-80 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <ClipboardCheck className="w-4 h-4 text-slate-400" />
                  <span>Installation Checklist (Disabled — Preview)</span>
                </div>
                <p className="text-xs text-slate-500">
                  Proposed categories (vehicle identity, product, testing, handover) require owner approval before persistence.
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 opacity-80 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <Camera className="w-4 h-4 text-slate-400" />
                  <span>Installation Photo Capture (Disabled — Preview)</span>
                </div>
                <p className="text-xs text-slate-500">
                  Camera access and photo storage are disabled pending privacy, retention, and storage approval.
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 opacity-80 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <PenTool className="w-4 h-4 text-slate-400" />
                  <span>Customer Signature Capture (Disabled — Preview)</span>
                </div>
                <p className="text-xs text-slate-500">
                  Signature collection is disabled pending legal consent, storage, and retention approval.
                </p>
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>

      <ConfirmDialog
        open={Boolean(finishTarget)}
        title="Complete Assigned Installation?"
        description={
          finishTarget
            ? `Confirm completing ${finishTarget.id} (${finishTarget.customerName} • ${finishTarget.vehicleReg})?`
            : ''
        }
        confirmLabel="Confirm Completion"
        busy={Boolean(busyId)}
        onCancel={() => setFinishTarget(null)}
        onConfirm={async () => {
          if (!finishTarget) return;
          setBusyId(finishTarget.id);
          setErrorMsg('');
          setSuccessMsg('');
          try {
            await onFinishInstallation(finishTarget.id);
            setSuccessMsg(`Installation ${finishTarget.id} completed.`);
            if (selectedJob?.id === finishTarget.id) {
              setSelectedJob({ ...selectedJob, status: 'COMPLETE' });
            }
            setFinishTarget(null);
          } catch (err: any) {
            setErrorMsg(err?.message || 'Failed to complete installation.');
            setFinishTarget(null);
          } finally {
            setBusyId(null);
          }
        }}
      />
    </div>
  );
}
