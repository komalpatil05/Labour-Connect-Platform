import React, { useState } from 'react';
import { useLabourConnect } from '../store/LabourConnectContext';

export function AdminConsoleScreen() {
  const {
    workers,
    jobs,
    reports,
    auditLog,
    navigate,
    signOut,
    resolveReport,
    toggleUserSuspension,
    toggleJobStatusAdmin,
  } = useLabourConnect();

  const [activeTab, setActiveTab] = useState<'reports' | 'users' | 'audit'>('reports');
  const [moderationTarget, setModerationTarget] = useState<{
    type: 'user' | 'job';
    id: string;
    label: string;
  } | null>(null);
  const [reasonInput, setReasonInput] = useState('');

  const openReportsCount = reports.filter(
    (r) => r.status === 'Open' || r.status === 'Under review'
  ).length;
  const openJobsCount = 54 + jobs.filter((j) => j.status === 'Open').length;
  const activeUsersCount =
    409 + workers.filter((w) => w.accountState === 'Active').length;

  const submitModeration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!moderationTarget || !reasonInput.trim()) return;
    if (moderationTarget.type === 'user') {
      toggleUserSuspension(moderationTarget.id, reasonInput);
    } else {
      toggleJobStatusAdmin(moderationTarget.id, reasonInput);
    }
    setModerationTarget(null);
    setReasonInput('');
  };

  const tabClass = (tab: typeof activeTab) =>
    activeTab === tab
      ? 'px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md whitespace-nowrap transition-colors'
      : 'px-gutter-md py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low whitespace-nowrap transition-colors';

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Admin Shell Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate({ name: 'landing' })}
            className="flex items-center gap-gutter-sm shrink-0"
          >
            <span className="w-9 h-9 rounded-lg bg-light-tertiary text-light-on-tertiary flex items-center justify-center">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                admin_panel_settings
              </span>
            </span>
            <span className="font-headline text-title-lg text-light-on-surface whitespace-nowrap">
              LabourConnect Admin
            </span>
          </button>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate({ name: 'landing' })}
              className="px-3 py-1.5 rounded-lg border border-light-outline-variant font-label text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low whitespace-nowrap"
            >
              Public site
            </button>
            <button
              type="button"
              onClick={signOut}
              className="px-3 py-1.5 rounded-lg border border-light-outline-variant font-label text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low whitespace-nowrap"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Operations &amp; moderation console
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              All administrative suspensions and report resolutions write an immutable audit event.
            </p>
          </div>
          <div className="flex flex-wrap gap-gutter-sm">
            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className={tabClass('reports')}
            >
              Reports queue ({openReportsCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('users')}
              className={tabClass('users')}
            >
              Users &amp; jobs
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('audit')}
              className={tabClass('audit')}
            >
              Audit log
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
            <p className="font-label text-label-md text-light-on-surface-variant">
              Total active users
            </p>
            <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
              {activeUsersCount}
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
            <p className="font-label text-label-md text-light-on-surface-variant">Open jobs</p>
            <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
              {openJobsCount}
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
            <p className="font-label text-label-md text-light-on-surface-variant">
              Completed connections
            </p>
            <p className="font-headline text-headline-md text-light-secondary tabular-nums mt-1">
              24
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
            <p className="font-label text-label-md text-light-on-surface-variant">Open reports</p>
            <p className="font-headline text-headline-md text-light-error tabular-nums mt-1">
              {openReportsCount}
            </p>
          </div>
        </section>

        {/* Inline Audit Reason Prompt */}
        {moderationTarget && (
          <form
            onSubmit={submitModeration}
            className="bg-light-surface-container-lowest border-2 border-light-primary rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md"
          >
            <label className="flex-1 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Mandatory audit reason for {moderationTarget.label}
              </span>
              <input
                type="text"
                required
                autoFocus
                placeholder="e.g. Verified duplicate account or policy violation"
                value={reasonInput}
                onChange={(e) => setReasonInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>
            <div className="flex items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={() => {
                  setModerationTarget(null);
                  setReasonInput('');
                }}
                className="px-gutter-md py-2 rounded-lg border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-gutter-md py-2 rounded-lg bg-light-error text-light-on-error font-label text-label-md"
              >
                Confirm &amp; write audit log
              </button>
            </div>
          </form>
        )}

        {/* Tab 1: Reports Queue */}
        {activeTab === 'reports' && (
          <section className="flex flex-col gap-gutter-md">
            <div className="w-full overflow-x-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th
                      scope="col"
                      className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                    >
                      Report ID
                    </th>
                    <th
                      scope="col"
                      className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                    >
                      Reported entity
                    </th>
                    <th
                      scope="col"
                      className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                    >
                      Reason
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
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {reports.map((report) => (
                    <tr key={report.id}>
                      <td className="px-gutter-md py-3.5 font-mono text-mono-sm whitespace-nowrap">
                        {report.id}
                      </td>
                      <td className="px-gutter-md py-3.5 font-body text-body-md">
                        {report.entityLabel}
                      </td>
                      <td className="px-gutter-md py-3.5 font-body text-body-md text-light-on-surface-variant">
                        {report.reason}
                      </td>
                      <td className="px-gutter-md py-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-md whitespace-nowrap ${
                            report.status === 'Open'
                              ? 'bg-light-error-container text-light-on-error-container'
                              : report.status === 'Under review'
                              ? 'bg-light-warning-container text-light-on-warning-container'
                              : 'bg-light-secondary-container text-light-on-secondary-container'
                          }`}
                        >
                          {report.status}
                        </span>
                      </td>
                      <td className="px-gutter-md py-3.5">
                        {report.status === 'Resolved' || report.status === 'Dismissed' ? (
                          <span className="font-label text-label-md text-light-on-surface-variant">
                            Closed
                          </span>
                        ) : report.status === 'Open' ? (
                          <button
                            type="button"
                            onClick={() => resolveReport(report.id, 'Resolved')}
                            className="px-3 py-1.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container whitespace-nowrap"
                          >
                            Resolve &amp; close job
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => resolveReport(report.id, 'Dismissed')}
                            className="px-3 py-1.5 rounded-lg border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low whitespace-nowrap"
                          >
                            Dismiss
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Tab 2: Users & Jobs */}
        {activeTab === 'users' && (
          <section className="flex flex-col gap-gutter-lg">
            <div className="w-full overflow-x-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th
                      scope="col"
                      className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                    >
                      User
                    </th>
                    <th
                      scope="col"
                      className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                    >
                      Role
                    </th>
                    <th
                      scope="col"
                      className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                    >
                      Account state
                    </th>
                    <th
                      scope="col"
                      className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                    >
                      Moderation
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {workers.map((w) => (
                    <tr key={w.id}>
                      <td className="px-gutter-md py-3.5 font-body text-body-md">
                        {w.name} (<span className="font-mono">{w.phone}</span>)
                      </td>
                      <td className="px-gutter-md py-3.5 font-label text-label-md">Labourer</td>
                      <td className="px-gutter-md py-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-md ${
                            w.accountState === 'Active'
                              ? 'bg-light-secondary-container text-light-on-secondary-container'
                              : 'bg-light-error-container text-light-on-error-container'
                          }`}
                        >
                          {w.accountState}
                        </span>
                      </td>
                      <td className="px-gutter-md py-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            setModerationTarget({
                              type: 'user',
                              id: w.id,
                              label: w.name,
                            })
                          }
                          className={`px-3 py-1.5 rounded-lg font-label text-label-md whitespace-nowrap ${
                            w.accountState === 'Active'
                              ? 'bg-light-error text-light-on-error'
                              : 'border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                          }`}
                        >
                          {w.accountState === 'Active'
                            ? 'Suspend with reason'
                            : 'Reinstate account'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="w-full overflow-x-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th
                      scope="col"
                      className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                    >
                      Job ID &amp; Title
                    </th>
                    <th
                      scope="col"
                      className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                    >
                      Employer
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
                      Moderation
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {jobs.slice(0, 4).map((j) => (
                    <tr key={j.id}>
                      <td className="px-gutter-md py-3.5 font-body text-body-md">
                        <span className="font-mono text-mono-sm text-light-on-surface-variant mr-2">
                          {j.code}
                        </span>
                        {j.title}
                      </td>
                      <td className="px-gutter-md py-3.5 font-body text-body-md text-light-on-surface-variant">
                        {j.employerName}
                      </td>
                      <td className="px-gutter-md py-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-md ${
                            j.status === 'Open'
                              ? 'bg-light-secondary-container text-light-on-secondary-container'
                              : 'bg-light-surface-container text-light-on-surface-variant'
                          }`}
                        >
                          {j.status}
                        </span>
                      </td>
                      <td className="px-gutter-md py-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            setModerationTarget({
                              type: 'job',
                              id: j.id,
                              label: `${j.code} (${j.title})`,
                            })
                          }
                          className="px-3 py-1.5 rounded-lg border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low whitespace-nowrap"
                        >
                          {j.status === 'Closed' ? 'Reopen listing' : 'Close listing'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Tab 3: Audit Log */}
        {activeTab === 'audit' && (
          <section className="flex flex-col gap-gutter-md">
            <div className="w-full overflow-x-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th
                      scope="col"
                      className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                    >
                      Timestamp (UTC)
                    </th>
                    <th
                      scope="col"
                      className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                    >
                      Actor
                    </th>
                    <th
                      scope="col"
                      className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                    >
                      Action
                    </th>
                    <th
                      scope="col"
                      className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                    >
                      Reason
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {auditLog.map((entry) => (
                    <tr key={entry.id}>
                      <td className="px-gutter-md py-3.5 font-mono text-mono-sm tabular-nums whitespace-nowrap">
                        {entry.timestampUtc}
                      </td>
                      <td className="px-gutter-md py-3.5 font-mono text-mono-sm">
                        {entry.actor}
                      </td>
                      <td className="px-gutter-md py-3.5 font-body text-body-md">{entry.action}</td>
                      <td className="px-gutter-md py-3.5 font-body text-body-md text-light-on-surface-variant">
                        {entry.reason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
