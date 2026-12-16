import { useLabourConnect } from '../store/LabourConnectContext';
import { SafeImage } from './SafeImage';

export function LabourerHeader({
  activeTab,
}: {
  activeTab: 'find-jobs' | 'my-applications' | 'labourer-profile';
}) {
  const {
    navigate,
    currentWorker,
    unreadNotificationsCount,
    signOut,
  } = useLabourConnect();

  const linkClass = (tab: typeof activeTab) =>
    tab === activeTab
      ? 'font-label text-label-lg text-light-primary border-b-2 border-light-primary py-5 whitespace-nowrap shrink-0'
      : 'font-label text-label-lg text-light-on-surface-variant hover:text-light-primary py-5 whitespace-nowrap shrink-0 transition-colors';

  const mobileLinkClass = (tab: typeof activeTab) =>
    tab === activeTab
      ? 'font-label text-label-md text-light-primary border-b-2 border-light-primary pb-2 whitespace-nowrap shrink-0'
      : 'font-label text-label-md text-light-on-surface-variant pb-2 whitespace-nowrap shrink-0';

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-xl">
          <button
            type="button"
            onClick={() => navigate({ name: 'landing' })}
            className="flex items-center gap-gutter-sm text-left shrink-0"
          >
            <span className="w-9 h-9 rounded-lg bg-light-primary text-light-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                handshake
              </span>
            </span>
            <span className="font-headline text-title-lg text-light-on-surface whitespace-nowrap">
              LabourConnect
            </span>
          </button>

          <nav aria-label="Labourer navigation" className="hidden md:flex items-center gap-gutter-lg">
            <button
              type="button"
              onClick={() => navigate({ name: 'find-jobs' })}
              aria-current={activeTab === 'find-jobs' ? 'page' : undefined}
              className={linkClass('find-jobs')}
            >
              Find jobs
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'my-applications' })}
              aria-current={activeTab === 'my-applications' ? 'page' : undefined}
              className={linkClass('my-applications')}
            >
              My applications
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'labourer-profile' })}
              aria-current={activeTab === 'labourer-profile' ? 'page' : undefined}
              className={linkClass('labourer-profile')}
            >
              My profile
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => navigate({ name: 'notifications' })}
            aria-label={`Notifications, ${unreadNotificationsCount} unread`}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              notifications
            </span>
            {unreadNotificationsCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-light-primary text-light-on-primary font-mono text-mono-sm tabular-nums"
              >
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate({ name: 'labourer-profile' })}
            className="flex items-center gap-gutter-xs pl-2 shrink-0"
          >
            <SafeImage
              src={currentWorker.avatar}
              alt={currentWorker.name}
              fallbackInitials={currentWorker.shortName.slice(0, 2).toUpperCase()}
              className="w-8 h-8 rounded-full object-cover border border-light-outline-variant text-label-sm"
            />
            <span className="hidden lg:inline font-label text-label-md text-light-on-surface whitespace-nowrap">
              {currentWorker.shortName}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void signOut()}
            className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-light-outline-variant text-light-on-surface-variant font-label text-label-md hover:bg-light-surface-container-low whitespace-nowrap shrink-0 transition-colors"
          >
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              logout
            </span>
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile labourer navigation"
        className="flex md:hidden items-center justify-between px-gutter-md pt-1 gap-gutter-md border-t border-light-outline-variant/60 overflow-x-auto"
      >
        <button
          type="button"
          onClick={() => navigate({ name: 'find-jobs' })}
          className={mobileLinkClass('find-jobs')}
        >
          Find jobs
        </button>
        <button
          type="button"
          onClick={() => navigate({ name: 'my-applications' })}
          className={mobileLinkClass('my-applications')}
        >
          My applications
        </button>
        <button
          type="button"
          onClick={() => navigate({ name: 'labourer-profile' })}
          className={mobileLinkClass('labourer-profile')}
        >
          My profile
        </button>
        <button
          type="button"
          onClick={() => void signOut()}
          className="font-label text-label-md text-light-primary pb-2 whitespace-nowrap shrink-0 sm:hidden"
        >
          Sign out
        </button>
      </nav>
    </header>
  );
}

export function EmployerHeader({
  activeTab,
}: {
  activeTab: 'employer-dashboard' | 'find-workers' | 'applicants';
}) {
  const { navigate, unreadNotificationsCount, session, signOut } = useLabourConnect();

  const linkClass = (tab: typeof activeTab) =>
    tab === activeTab
      ? 'font-label text-label-lg text-light-primary border-b-2 border-light-primary py-5 whitespace-nowrap shrink-0'
      : 'font-label text-label-lg text-light-on-surface-variant hover:text-light-primary py-5 whitespace-nowrap shrink-0 transition-colors';

  const mobileLinkClass = (tab: typeof activeTab) =>
    tab === activeTab
      ? 'font-label text-label-md text-light-primary border-b-2 border-light-primary pb-2 whitespace-nowrap shrink-0'
      : 'font-label text-label-md text-light-on-surface-variant pb-2 whitespace-nowrap shrink-0';

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-xl">
          <button
            type="button"
            onClick={() => navigate({ name: 'landing' })}
            className="flex items-center gap-gutter-sm text-left shrink-0"
          >
            <span className="w-9 h-9 rounded-lg bg-light-secondary text-light-on-secondary flex items-center justify-center">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                handshake
              </span>
            </span>
            <span className="font-headline text-title-lg text-light-on-surface whitespace-nowrap">
              LabourConnect
            </span>
          </button>

          <nav aria-label="Employer navigation" className="hidden md:flex items-center gap-gutter-lg">
            <button
              type="button"
              onClick={() => navigate({ name: 'employer-dashboard' })}
              aria-current={activeTab === 'employer-dashboard' ? 'page' : undefined}
              className={linkClass('employer-dashboard')}
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'find-workers' })}
              aria-current={activeTab === 'find-workers' ? 'page' : undefined}
              className={linkClass('find-workers')}
            >
              Find workers
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'applicants' })}
              aria-current={activeTab === 'applicants' ? 'page' : undefined}
              className={linkClass('applicants')}
            >
              Applicants
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => navigate({ name: 'post-job' })}
            className="inline-flex items-center gap-1 px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container whitespace-nowrap shrink-0 transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>Post a job</span>
          </button>

          <button
            type="button"
            onClick={() => navigate({ name: 'notifications' })}
            aria-label={`Notifications, ${unreadNotificationsCount} unread`}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              notifications
            </span>
            {unreadNotificationsCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-light-primary text-light-on-primary font-mono text-mono-sm tabular-nums"
              >
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          {session.userName && (
            <span className="hidden lg:inline font-label text-label-md text-light-on-surface whitespace-nowrap pl-1">
              {session.userName}
            </span>
          )}

          <button
            type="button"
            onClick={() => void signOut()}
            className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-light-outline-variant text-light-on-surface-variant font-label text-label-md hover:bg-light-surface-container-low whitespace-nowrap shrink-0 transition-colors"
          >
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              logout
            </span>
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile employer navigation"
        className="flex md:hidden items-center justify-between px-gutter-md pt-1 gap-gutter-md border-t border-light-outline-variant/60 overflow-x-auto"
      >
        <button
          type="button"
          onClick={() => navigate({ name: 'employer-dashboard' })}
          className={mobileLinkClass('employer-dashboard')}
        >
          Dashboard
        </button>
        <button
          type="button"
          onClick={() => navigate({ name: 'find-workers' })}
          className={mobileLinkClass('find-workers')}
        >
          Find workers
        </button>
        <button
          type="button"
          onClick={() => navigate({ name: 'applicants' })}
          className={mobileLinkClass('applicants')}
        >
          Applicants
        </button>
        <button
          type="button"
          onClick={() => void signOut()}
          className="font-label text-label-md text-light-primary pb-2 whitespace-nowrap shrink-0 sm:hidden"
        >
          Sign out
        </button>
      </nav>
    </header>
  );
}
