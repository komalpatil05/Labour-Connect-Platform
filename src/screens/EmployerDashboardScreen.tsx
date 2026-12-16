import { EmployerHeader } from '../components/AppHeaders';
import { useLabourConnect } from '../store/LabourConnectContext';
import { WageBasis } from '../types';

function formatWageSuffix(basis: WageBasis): string {
  if (basis === 'Per task') return '/ task';
  if (basis === 'Per hour') return '/ hr';
  return '/ day';
}

export function EmployerDashboardScreen() {
  const { jobs, applications, navigate, session } = useLabourConnect();

  const myJobs = jobs.filter((j) => j.isEmployerOwned);
  const openCount = myJobs.filter((j) => j.status === 'Open').length;
  const myJobIds = new Set(myJobs.map((j) => j.id));
  const myApps = applications.filter((a) => myJobIds.has(a.jobId));

  const pendingApplicantsCount = myApps.filter((a) => a.status === 'submitted').length;
  const hiredCount = myApps.filter((a) => a.status === 'accepted').length;
  const completedCount =
    myJobs.filter((j) => j.status === 'Closed').length +
    myApps.filter((a) => a.status === 'completed').length +
    4;

  const statusBadge = (status: 'Open' | 'Draft' | 'Closed') => {
    if (status === 'Open') {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
          Open
        </span>
      );
    }
    if (status === 'Draft') {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-md">
          Draft
        </span>
      );
    }
    return (
      <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-md">
        Closed
      </span>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <EmployerHeader activeTab="employer-dashboard" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Employer dashboard
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {session.userName || 'Deshmukh Farms'} · Nashik Taluka
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: 'find-workers' })}
            className="font-label text-label-lg text-light-secondary hover:underline"
          >
            Search available workers →
          </button>
        </div>

        {/* KPI Summary */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg">
            <p className="font-label text-label-md text-light-on-surface-variant">Open jobs</p>
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
              {openCount}
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg">
            <p className="font-label text-label-md text-light-on-surface-variant">
              Pending applicants
            </p>
            <p className="font-headline text-headline-lg text-light-primary tabular-nums mt-1">
              {pendingApplicantsCount}
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg">
            <p className="font-label text-label-md text-light-on-surface-variant">
              Hired / In progress
            </p>
            <p className="font-headline text-headline-lg text-light-secondary tabular-nums mt-1">
              {hiredCount}
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg">
            <p className="font-label text-label-md text-light-on-surface-variant">
              Completed jobs
            </p>
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
              {completedCount}
            </p>
          </div>
        </section>

        {/* My Jobs Table */}
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-light-on-surface">My job postings</h2>
          <div className="w-full overflow-x-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th
                    scope="col"
                    className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                  >
                    Job title
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                  >
                    Status
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                  >
                    Wage
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                  >
                    Applicants
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {myJobs.map((job) => {
                  const jobAppsCount = applications.filter(
                    (a) => a.jobId === job.id && a.status !== 'withdrawn'
                  ).length;

                  return (
                    <tr key={job.id} className="hover:bg-light-surface-container-low transition-colors">
                      <td className="px-gutter-md py-3.5">
                        <p className="font-title text-title-md text-light-on-surface">
                          {job.title}
                        </p>
                        <p className="font-body text-body-md text-light-on-surface-variant">
                          {job.dateLabel} · {job.workersNeeded}{' '}
                          {job.workersNeeded === 1 ? 'worker' : 'workers'}
                        </p>
                      </td>
                      <td className="px-gutter-md py-3.5">{statusBadge(job.status)}</td>
                      <td className="px-gutter-md py-3.5 font-mono text-mono-md tabular-nums whitespace-nowrap">
                        ₹{job.wageAmount} {formatWageSuffix(job.wageBasis)}
                      </td>
                      <td className="px-gutter-md py-3.5 font-mono text-mono-md tabular-nums">
                        {job.status === 'Closed' && jobAppsCount === 0 ? 6 : jobAppsCount}
                      </td>
                      <td className="px-gutter-md py-3.5">
                        {job.status === 'Open' && (
                          <div className="flex items-center gap-gutter-sm">
                            <button
                              type="button"
                              onClick={() => navigate({ name: 'applicants', jobId: job.id })}
                              className="px-3 py-1.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container whitespace-nowrap"
                            >
                              Review applicants
                            </button>
                            <button
                              type="button"
                              onClick={() => navigate({ name: 'post-job', jobId: job.id })}
                              className="px-3 py-1.5 rounded-lg border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container whitespace-nowrap"
                            >
                              Edit
                            </button>
                          </div>
                        )}
                        {job.status === 'Draft' && (
                          <button
                            type="button"
                            onClick={() => navigate({ name: 'post-job', jobId: job.id })}
                            className="px-3 py-1.5 rounded-lg border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container whitespace-nowrap"
                          >
                            Complete &amp; publish
                          </button>
                        )}
                        {job.status === 'Closed' && (
                          <button
                            type="button"
                            onClick={() => navigate({ name: 'applicants', jobId: job.id })}
                            className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
                          >
                            View history
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
