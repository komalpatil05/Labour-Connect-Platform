import React, { useState } from 'react';
import { useLabourConnect } from '../store/LabourConnectContext';
import { WageBasis } from '../types';

function formatWageSuffix(basis: WageBasis): string {
  if (basis === 'Per task') return '/ task';
  if (basis === 'Per hour') return '/ hr';
  return '/ day';
}

export function JobDetailScreen({ jobId }: { jobId: string }) {
  const {
    jobs,
    applications,
    currentWorker,
    navigate,
    applyToJob,
    submitJobReport,
  } = useLabourConnect();

  const job = jobs.find((j) => j.id === jobId) ?? jobs[0];
  const existingApp = applications.find(
    (a) => a.jobId === job.id && a.workerId === currentWorker.id && a.status !== 'withdrawn'
  );

  const [justApplied, setJustApplied] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Misleading wage terms');
  const [submittedReportId, setSubmittedReportId] = useState<string | null>(null);

  const isApplied = Boolean(existingApp) || justApplied;

  const handleApply = () => {
    if (isApplied || job.status !== 'Open') return;
    const ok = applyToJob(job.id);
    if (ok) setJustApplied(true);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = submitJobReport(job.id, reportReason);
    setSubmittedReportId(id);
    setReportOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Contextual Detail Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate({ name: 'find-jobs' })}
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface hover:text-light-primary transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to open jobs</span>
          </button>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate({ name: 'my-applications' })}
              className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary"
            >
              My applications
            </button>
            <button
              type="button"
              onClick={() => setReportOpen((v) => !v)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-light-outline-variant text-light-on-surface-variant font-label text-label-md hover:bg-light-surface-container-low transition-colors"
            >
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                flag
              </span>
              <span>Report listing</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-md">
        {submittedReportId && (
          <div className="p-3 rounded-lg bg-light-warning-container text-light-on-warning-container border border-light-outline-variant flex items-center justify-between gap-gutter-md">
            <span className="font-body text-body-md">
              Report <span className="font-mono">{submittedReportId}</span> submitted to Admin
              moderation queue for Job ID <span className="font-mono">{job.code}</span>.
            </span>
            <button
              type="button"
              onClick={() => navigate({ name: 'admin-console' })}
              className="font-label text-label-md underline shrink-0"
            >
              View in Admin Console →
            </button>
          </div>
        )}

        {reportOpen && (
          <form
            onSubmit={handleReportSubmit}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md"
          >
            <label className="flex-1 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Reason for reporting {job.code}
              </span>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
              >
                <option value="Misleading wage terms">Misleading wage terms</option>
                <option value="Duplicate or spam listing">Duplicate or spam listing</option>
                <option value="Unsafe site conditions">Unsafe site conditions</option>
                <option value="Fake employer contact">Fake employer contact</option>
              </select>
            </label>
            <div className="flex items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="px-gutter-md py-2 rounded-lg border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-gutter-md py-2 rounded-lg bg-light-error text-light-on-error font-label text-label-md"
              >
                Submit report
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Main Job Specification */}
          <div className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
                  {job.category === 'Household' ? 'Household & Repair' : job.category}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-label text-label-md ${
                    job.status === 'Open'
                      ? 'bg-light-surface-container text-light-on-surface'
                      : 'bg-light-error-container text-light-on-error-container'
                  }`}
                >
                  {job.status}
                </span>
              </div>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                Job ID: {job.code}
              </span>
            </div>

            <div>
              <h1 className="font-headline text-headline-lg text-light-on-surface">{job.title}</h1>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Posted by {job.employerName} · {job.location} ({job.distanceKm} km from your
                location)
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md p-gutter-md rounded-lg bg-light-surface-container-low border border-light-outline-variant">
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  Wage &amp; basis
                </p>
                <p className="font-mono text-mono-md text-light-secondary tabular-nums mt-0.5">
                  ₹{job.wageAmount} {formatWageSuffix(job.wageBasis)}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant">Schedule</p>
                <p className="font-mono text-mono-md text-light-on-surface tabular-nums mt-0.5">
                  {job.dateLabel}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  Workers needed
                </p>
                <p className="font-mono text-mono-md text-light-on-surface tabular-nums mt-0.5">
                  {job.workersNeeded} {job.workersNeeded === 1 ? 'worker' : 'workers'}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  Shift hours
                </p>
                <p className="font-mono text-mono-md text-light-on-surface tabular-nums mt-0.5">
                  {job.shiftHours}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">Work description</h2>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
                {job.description}
              </p>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">Required skills</h2>
              <div className="flex flex-wrap gap-gutter-sm">
                {job.requiredSkills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-md"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Application Action Panel */}
          <aside className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Apply for this job
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Your profile (skills, experience, and expected wage) will be shared with{' '}
              {job.employerName}.
            </p>

            {existingApp?.status === 'accepted' || existingApp?.status === 'completed' ? (
              <div className="p-3 rounded-lg bg-light-secondary-container text-light-on-secondary-container flex flex-col gap-1">
                <p className="font-label text-label-md">Employer contact unlocked</p>
                <p className="font-mono text-mono-md tabular-nums">
                  {job.employerContactName} · {job.employerPhone}
                </p>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-start gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-light-tertiary text-title-md shrink-0"
                  aria-hidden="true"
                >
                  lock
                </span>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Your phone number stays hidden until the employer accepts your application.
                </p>
              </div>
            )}

            <button
              type="button"
              disabled={isApplied || job.status !== 'Open'}
              onClick={handleApply}
              className={`w-full py-3 rounded-lg font-label text-label-lg transition-colors ${
                isApplied || job.status !== 'Open'
                  ? 'bg-light-surface-container text-light-on-surface-variant cursor-not-allowed'
                  : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
              }`}
            >
              {isApplied
                ? existingApp?.status === 'accepted'
                  ? 'Accepted'
                  : existingApp?.status === 'completed'
                  ? 'Completed'
                  : 'Applied (Submitted)'
                : job.status !== 'Open'
                ? 'Job closed'
                : 'Submit application'}
            </button>

            {isApplied && (
              <div className="p-3 rounded-lg bg-light-secondary-container text-light-on-secondary-container flex flex-col gap-gutter-xs">
                <p className="font-label text-label-lg">
                  {existingApp?.status === 'accepted'
                    ? 'Application accepted'
                    : 'Application submitted'}
                </p>
                <p className="font-body text-body-md">
                  Duplicate applications are prevented. Track status in My Applications.
                </p>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'my-applications' })}
                  className="text-left font-label text-label-md underline mt-1"
                >
                  Go to My Applications →
                </button>
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
