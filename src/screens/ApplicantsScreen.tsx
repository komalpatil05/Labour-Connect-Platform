import { EmployerHeader } from '../components/AppHeaders';
import { SafeImage } from '../components/SafeImage';
import { useLabourConnect } from '../store/LabourConnectContext';
import { WageBasis } from '../types';

function formatWageSuffix(basis: WageBasis): string {
  if (basis === 'Per task') return '/ task';
  if (basis === 'Per hour') return '/ hr';
  return '/ day';
}

export function ApplicantsScreen({ jobId }: { jobId?: string }) {
  const {
    jobs,
    applications,
    navigate,
    decideApplicant,
    confirmEmployerCompletion,
  } = useLabourConnect();

  const employerJobs = jobs.filter((j) => j.isEmployerOwned);
  const selectedJob =
    (jobId ? employerJobs.find((j) => j.id === jobId) : undefined) ??
    employerJobs[0] ??
    jobs[0];

  const jobApplications = applications.filter(
    (a) => a.jobId === selectedJob.id && a.status !== 'withdrawn'
  );

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <EmployerHeader activeTab="applicants" />

      <main className="flex-1 max-w-5xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Applicant review
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Job: <span className="font-title text-light-on-surface">{selectedJob.title}</span> · ₹
              {selectedJob.wageAmount} {formatWageSuffix(selectedJob.wageBasis)} ·{' '}
              {selectedJob.workersNeeded}{' '}
              {selectedJob.workersNeeded === 1 ? 'worker' : 'workers'} needed
            </p>
          </div>

          <div className="flex items-center gap-gutter-md">
            {employerJobs.length > 1 && (
              <select
                aria-label="Select job posting"
                value={selectedJob.id}
                onChange={(e) => navigate({ name: 'applicants', jobId: e.target.value })}
                className="px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
              >
                {employerJobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title} ({j.status})
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => navigate({ name: 'employer-dashboard' })}
              className="font-label text-label-lg text-light-primary hover:underline whitespace-nowrap"
            >
              ← Back to My Jobs
            </button>
          </div>
        </div>

        {jobApplications.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <p className="font-headline text-title-lg text-light-on-surface">
              No active applicants for this job yet
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              You can invite available workers directly from the worker directory.
            </p>
            <button
              type="button"
              onClick={() => navigate({ name: 'find-workers' })}
              className="mt-2 px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md"
            >
              Find available workers
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-md">
            {jobApplications.map((app) => (
              <article
                key={app.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-md">
                    <SafeImage
                      src={app.workerAvatar}
                      alt={app.workerName}
                      fallbackInitials={app.workerName.slice(0, 2).toUpperCase()}
                      className="w-12 h-12 rounded-full object-cover border border-light-outline-variant text-title-md shrink-0"
                    />
                    <div>
                      <h2 className="font-headline text-title-lg text-light-on-surface">
                        {app.workerName}
                      </h2>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {app.workerSummary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-gutter-sm">
                    {app.status === 'submitted' && (
                      <span className="px-2.5 py-0.5 rounded-full bg-light-warning-container text-light-on-warning-container font-label text-label-md">
                        Submitted
                      </span>
                    )}
                    {app.status === 'accepted' && (
                      <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
                        Accepted
                      </span>
                    )}
                    {app.status === 'rejected' && (
                      <span className="px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md">
                        Rejected
                      </span>
                    )}
                    {app.status === 'completed' && (
                      <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
                        Completed (Both confirmed)
                      </span>
                    )}
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                      ₹{app.workerExpectedWage} {formatWageSuffix(app.workerWageBasis)}
                    </span>
                  </div>
                </div>

                {(app.status === 'accepted' || app.status === 'completed') && (
                  <div className="p-3 rounded-lg bg-light-secondary-container text-light-on-secondary-container flex flex-wrap items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-mono-md tabular-nums">
                      Contact unlocked: {app.workerPhone}
                    </span>
                    <button
                      type="button"
                      disabled={app.employerConfirmed}
                      onClick={() => confirmEmployerCompletion(app.id)}
                      className={`px-3 py-1.5 rounded-lg font-label text-label-md transition-colors ${
                        app.employerConfirmed
                          ? 'bg-light-surface-container-lowest text-light-on-secondary-container cursor-not-allowed'
                          : 'bg-light-secondary text-light-on-secondary hover:opacity-90'
                      }`}
                    >
                      {app.employerConfirmed
                        ? 'Completed (Confirmed)'
                        : 'Confirm work completed'}
                    </button>
                  </div>
                )}

                {app.status === 'submitted' && (
                  <footer className="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
                    <span className="font-body text-body-md text-light-on-surface-variant flex items-center gap-1">
                      <span
                        className="material-symbols-outlined text-title-md text-light-outline"
                        aria-hidden="true"
                      >
                        lock
                      </span>
                      Phone number reveals after acceptance.
                    </span>
                    <div className="flex items-center gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => decideApplicant(app.id, 'rejected')}
                        className="px-gutter-md py-2 rounded-lg border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => decideApplicant(app.id, 'accepted')}
                        className="px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
                      >
                        Accept applicant
                      </button>
                    </div>
                  </footer>
                )}
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
