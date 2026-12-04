import { useState } from 'react';
import { LabourerHeader } from '../components/AppHeaders';
import { useLabourConnect } from '../store/LabourConnectContext';
import { ApplicationStatus, WageBasis } from '../types';

function formatWageSuffix(basis: WageBasis): string {
  if (basis === 'Per task') return '/ task';
  if (basis === 'Per hour') return '/ hr';
  return '/ day';
}

export function MyApplicationsScreen() {
  const {
    applications,
    jobs,
    currentWorker,
    navigate,
    withdrawApplication,
    confirmWorkerCompletion,
    rateCompletedJob,
  } = useLabourConnect();

  const [activeTab, setActiveTab] = useState<'all' | 'accepted' | 'submitted' | 'completed'>('all');

  const myApps = applications.filter((a) => a.workerId === currentWorker.id);

  const countByTab = {
    all: myApps.length,
    accepted: myApps.filter((a) => a.status === 'accepted').length,
    submitted: myApps.filter((a) => a.status === 'submitted').length,
    completed: myApps.filter((a) => a.status === 'completed').length,
  };

  const filteredApps = myApps.filter((a) =>
    activeTab === 'all' ? true : a.status === activeTab
  );

  const tabClass = (tab: typeof activeTab) =>
    activeTab === tab
      ? 'px-3 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md whitespace-nowrap transition-colors'
      : 'px-3 py-1.5 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-md hover:bg-light-surface-container-high whitespace-nowrap transition-colors';

  const statusBadge = (status: ApplicationStatus) => {
    switch (status) {
      case 'accepted':
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
            Accepted · In Progress
          </span>
        );
      case 'submitted':
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-light-warning-container text-light-on-warning-container font-label text-label-md">
            Submitted
          </span>
        );
      case 'completed':
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
            Completed (Both confirmed)
          </span>
        );
      case 'withdrawn':
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-md">
            Withdrawn
          </span>
        );
      case 'rejected':
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md">
            Not selected
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <LabourerHeader activeTab="my-applications" />

      <main className="flex-1 max-w-5xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              My applications
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Track application status, withdraw before acceptance, and confirm work completion.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: 'find-jobs' })}
            className="px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap"
          >
            Browse more jobs
          </button>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
          <button type="button" onClick={() => setActiveTab('all')} className={tabClass('all')}>
            All ({countByTab.all})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('accepted')}
            className={tabClass('accepted')}
          >
            Accepted &amp; Active ({countByTab.accepted})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('submitted')}
            className={tabClass('submitted')}
          >
            Submitted ({countByTab.submitted})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('completed')}
            className={tabClass('completed')}
          >
            Completed ({countByTab.completed})
          </button>
        </div>

        <div className="flex flex-col gap-gutter-md">
          {filteredApps.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <p className="font-headline text-title-lg text-light-on-surface">
                No applications in this status
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Switch tabs or browse nearby open jobs to apply.
              </p>
            </div>
          ) : (
            filteredApps.map((app) => {
              const job = jobs.find((j) => j.id === app.jobId);
              if (!job) return null;

              return (
                <article
                  key={app.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
                >
                  <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
                    <div>
                      <div className="flex items-center gap-gutter-sm mb-1">
                        {statusBadge(app.status)}
                        <span className="font-mono text-mono-sm text-light-on-surface-variant">
                          {app.appliedDate}
                        </span>
                      </div>
                      <h2 className="font-headline text-title-lg text-light-on-surface">
                        <button
                          type="button"
                          onClick={() => navigate({ name: 'job-detail', jobId: job.id })}
                          className="text-left hover:text-light-primary transition-colors"
                        >
                          {job.title}
                        </button>
                      </h2>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {job.employerName} · {job.location}
                        {app.status !== 'completed' ? ` · ${app.dateRangeOverride ?? job.dateLabel}` : ''}
                      </p>
                    </div>
                    <span
                      className={`font-mono text-title-md tabular-nums ${
                        app.status === 'completed' ? 'text-light-on-surface' : 'text-light-secondary'
                      }`}
                    >
                      ₹{job.wageAmount} {formatWageSuffix(job.wageBasis)}
                    </span>
                  </div>

                  {app.status === 'accepted' && (
                    <div className="p-gutter-md rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
                      <div className="flex items-center gap-gutter-sm">
                        <span
                          className="material-symbols-outlined text-light-secondary"
                          aria-hidden="true"
                        >
                          lock_open
                        </span>
                        <div>
                          <p className="font-label text-label-md text-light-on-surface">
                            Employer contact unlocked
                          </p>
                          <p className="font-mono text-mono-md text-light-on-surface tabular-nums">
                            {job.employerContactName} · {job.employerPhone}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={app.workerConfirmed}
                        onClick={() => confirmWorkerCompletion(app.id)}
                        className={`px-gutter-md py-2 rounded-lg font-label text-label-lg transition-colors ${
                          app.workerConfirmed
                            ? 'bg-light-warning-container text-light-on-warning-container cursor-not-allowed'
                            : 'bg-light-secondary text-light-on-secondary hover:opacity-90'
                        }`}
                      >
                        {app.workerConfirmed
                          ? 'Completion pending employer'
                          : 'Confirm work completed'}
                      </button>
                    </div>
                  )}

                  {(app.status === 'submitted' || app.status === 'withdrawn') && (
                    <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
                      <span className="font-body text-body-md text-light-on-surface-variant flex items-center gap-1">
                        <span
                          className="material-symbols-outlined text-title-md text-light-outline"
                          aria-hidden="true"
                        >
                          lock
                        </span>
                        Contact details unlock after employer acceptance.
                      </span>
                      <button
                        type="button"
                        disabled={app.status === 'withdrawn'}
                        onClick={() => withdrawApplication(app.id)}
                        className={`px-gutter-md py-2 rounded-lg font-label text-label-lg transition-colors ${
                          app.status === 'withdrawn'
                            ? 'bg-light-surface-container text-light-on-surface-variant cursor-not-allowed'
                            : 'border border-light-outline-variant text-light-error hover:bg-light-error-container'
                        }`}
                      >
                        {app.status === 'withdrawn' ? 'Withdrawn' : 'Withdraw application'}
                      </button>
                    </div>
                  )}

                  {app.status === 'completed' && (
                    <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
                      {app.rating ? (
                        <span className="font-body text-body-md text-light-on-surface-variant">
                          You rated this employer {app.rating} / 5 stars.
                        </span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="font-body text-body-md text-light-on-surface-variant">
                            Rate employer:
                          </span>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => rateCompletedJob(app.id, star)}
                              className="px-2 py-1 rounded border border-light-outline-variant font-mono text-mono-sm hover:bg-light-secondary-container"
                            >
                              {star}★
                            </button>
                          ))}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => navigate({ name: 'job-detail', jobId: job.id })}
                        className="font-label text-label-md text-light-primary hover:underline"
                      >
                        View job details
                      </button>
                    </div>
                  )}

                  {app.status === 'rejected' && (
                    <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
                      <span className="font-body text-body-md text-light-on-surface-variant">
                        Employer selected another applicant for this shift.
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate({ name: 'find-jobs' })}
                        className="font-label text-label-md text-light-primary hover:underline"
                      >
                        Find similar jobs
                      </button>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
