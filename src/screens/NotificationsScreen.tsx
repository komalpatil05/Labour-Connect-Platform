import { useLabourConnect } from '../store/LabourConnectContext';

export function NotificationsScreen() {
  const {
    notifications,
    session,
    navigate,
    markNotificationRead,
    markAllNotificationsRead,
    signOut,
  } = useLabourConnect();

  const backRoute =
    session.role === 'employer' ? ({ name: 'employer-dashboard' } as const) : ({ name: 'find-jobs' } as const);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Shared Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate(backRoute)}
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface hover:text-light-primary transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to workspace</span>
          </button>

          <div className="flex items-center gap-gutter-md">
            {session.role === 'employer' ? (
              <button
                type="button"
                onClick={() => navigate({ name: 'employer-dashboard' })}
                className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary"
              >
                Employer dashboard
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate({ name: 'my-applications' })}
                className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary"
              >
                My applications
              </button>
            )}
            <button
              type="button"
              onClick={() => void signOut()}
              className="font-label text-label-md text-light-primary hover:underline"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">Notifications</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              In-app status updates for applications, hires, and work completion.
            </p>
          </div>
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="font-label text-label-lg text-light-primary hover:underline"
          >
            Mark all as read
          </button>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          {notifications.map((notif) => (
            <button
              key={notif.id}
              type="button"
              onClick={() => {
                markNotificationRead(notif.id);
                navigate(notif.targetRoute);
              }}
              className={`text-left rounded-md p-gutter-md flex items-start justify-between gap-gutter-md transition-colors ${
                notif.unread
                  ? 'bg-light-surface-container-lowest border-2 border-light-primary hover:bg-light-surface-container-low'
                  : 'bg-light-surface-container-low border border-light-outline-variant hover:bg-light-surface-container'
              }`}
            >
              <div className="flex items-start gap-gutter-md">
                <span
                  aria-label={notif.unread ? 'Unread' : 'Read'}
                  className={`w-2.5 h-2.5 rounded-full mt-2 shrink-0 ${
                    notif.unread ? 'bg-light-primary' : 'bg-transparent'
                  }`}
                />
                <div>
                  <p
                    className={`font-title text-title-md ${
                      notif.unread ? 'text-light-on-surface' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {notif.title}
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {notif.body}
                  </p>
                </div>
              </div>
              <span className="font-mono text-mono-sm text-light-on-surface-variant shrink-0">
                {notif.timeAgo}
              </span>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
