import { HERO_LOCAL_WORK_IMG } from '../data/seedData';
import { useLabourConnect } from '../store/LabourConnectContext';
import { WageBasis } from '../types';
import { SafeImage } from '../components/SafeImage';

function formatWageSuffix(basis: WageBasis): string {
  if (basis === 'Per task') return '/ task';
  if (basis === 'Per hour') return '/ hr';
  return '/ day';
}

export function LandingScreen() {
  const { navigate, jobs, workers, session, signOut } = useLabourConnect();
  const dashboardRoute =
    session.role === 'employer'
      ? ({ name: 'employer-dashboard' } as const)
      : ({ name: 'find-jobs' } as const);
  const openJobs = jobs.filter((j) => j.status === 'Open');
  const previewJobs = openJobs.slice(0, 3);
  const activeWorkersCount = workers.filter((w) => w.available && w.accountState === 'Active').length;

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Public Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate({ name: 'landing' })}
            className="flex items-center gap-gutter-sm text-light-on-surface shrink-0"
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

          <nav aria-label="Public navigation" className="hidden md:flex items-center gap-gutter-lg">
            <button
              type="button"
              onClick={scrollToHowItWorks}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors whitespace-nowrap"
            >
              How it works
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'find-jobs' })}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors whitespace-nowrap"
            >
              Browse open jobs
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'find-workers' })}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors whitespace-nowrap"
            >
              Find workers
            </button>
          </nav>

          <div className="flex items-center gap-gutter-sm shrink-0">
            {session.signedIn ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate(dashboardRoute)}
                  className="px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap"
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="px-gutter-md py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors whitespace-nowrap"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'auth', mode: 'signin' })}
                  className="px-gutter-md py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors whitespace-nowrap"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'auth', mode: 'register' })}
                  className="px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl md:py-section">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
              <div className="inline-flex items-center gap-gutter-xs self-start px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container">
                <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                  location_on
                </span>
                <span className="font-label text-label-md">Nashik, Pune &amp; Baramati Pilot</span>
              </div>

              <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
                Direct local work, clear daily wages, zero middlemen.
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                Find nearby farm, construction, and household work with transparent pay before you
                apply—or hire verified local workers with clear availability.
              </p>

              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => navigate({ name: 'find-jobs' })}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    work
                  </span>
                  <span>Find work near me</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'employer-dashboard' })}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    person_search
                  </span>
                  <span>Hire local workers</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
                <div>
                  <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                    {138 + openJobs.length}
                  </p>
                  <p className="font-label text-label-md text-light-on-surface-variant">
                    Open local jobs
                  </p>
                </div>
                <div>
                  <p className="font-headline text-headline-md text-light-secondary tabular-nums">
                    {377 + activeWorkersCount}+
                  </p>
                  <p className="font-label text-label-md text-light-on-surface-variant">
                    Active workers
                  </p>
                </div>
                <div>
                  <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                    100%
                  </p>
                  <p className="font-label text-label-md text-light-on-surface-variant">
                    Upfront wage terms
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest shadow-sm">
                <SafeImage
                  src={HERO_LOCAL_WORK_IMG}
                  alt="Local skilled workers collaborating on a sunlit site"
                  fallbackIcon="agriculture"
                  className="w-full h-80 md:h-96 object-cover"
                />
                <div className="p-gutter-md bg-light-surface-container-low flex items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="material-symbols-outlined text-light-secondary" aria-hidden="true">
                      verified_user
                    </span>
                    <span className="font-body text-body-md text-light-on-surface">
                      Phone numbers stay private until an application is accepted.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Open Jobs Preview */}
        <section className="bg-light-surface-container-low border-y border-light-outline-variant py-gutter-xl md:py-section">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg">
            <div className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-lg">
              <div>
                <h2 className="font-headline text-headline-lg text-light-on-surface">
                  Open jobs posted today
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Clear wage basis, location, and worker count shown upfront.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate({ name: 'find-jobs' })}
                className="inline-flex items-center gap-1 font-label text-label-lg text-light-primary hover:underline"
              >
                <span>View all open jobs</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {previewJobs.map((job) => (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => navigate({ name: 'job-detail', jobId: job.id })}
                  className="text-left h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg hover:border-light-primary transition-colors flex flex-col justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-sm w-full">
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-md ${
                          job.category === 'Agriculture'
                            ? 'bg-light-secondary-container text-light-on-secondary-container'
                            : 'bg-light-surface-container text-light-on-surface'
                        }`}
                      >
                        {job.category}
                      </span>
                      <span className="font-mono text-mono-md text-light-secondary tabular-nums">
                        ₹{job.wageAmount} {formatWageSuffix(job.wageBasis)}
                      </span>
                    </div>
                    <h3 className="font-headline text-title-lg text-light-on-surface">
                      {job.title}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant line-clamp-2">
                      {job.description}
                    </p>
                  </div>
                  <div className="w-full pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between text-light-on-surface-variant font-label text-label-md">
                    <span>{job.location}</span>
                    <span className="font-mono tabular-nums">
                      {job.workersNeeded} {job.workersNeeded === 1 ? 'worker' : 'workers'} needed
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl md:py-section">
          <div className="mb-gutter-lg">
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              How LabourConnect works
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Built for speed on mobile browsers—no app download or complex resumes required.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-sm text-light-primary">
                <span className="material-symbols-outlined" aria-hidden="true">
                  engineering
                </span>
                <h3 className="font-headline text-title-lg text-light-on-surface">For Labourers</h3>
              </div>
              <ol className="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface-variant list-decimal pl-5">
                <li>
                  Register with your 10-digit mobile number and set your skills, daily wage, and
                  travel radius.
                </li>
                <li>Filter nearby jobs by work type, date, and pay—apply in one tap.</li>
                <li>
                  See application status clearly; employer phone details unlock as soon as you are
                  accepted.
                </li>
              </ol>
              <div className="pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => navigate({ name: 'labourer-profile' })}
                  className="font-label text-label-lg text-light-primary hover:underline"
                >
                  Set up worker profile →
                </button>
              </div>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-sm text-light-secondary">
                <span className="material-symbols-outlined" aria-hidden="true">
                  agriculture
                </span>
                <h3 className="font-headline text-title-lg text-light-on-surface">
                  For Farmers, Households &amp; Contractors
                </h3>
              </div>
              <ol className="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface-variant list-decimal pl-5">
                <li>
                  Post a structured job with location, dates, wage basis, and number of workers
                  needed.
                </li>
                <li>
                  Review applicants or search available workers directly by skill and location.
                </li>
                <li>
                  Accept the right candidates, coordinate after contact unlock, and confirm work
                  completion.
                </li>
              </ol>
              <div className="pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => navigate({ name: 'post-job' })}
                  className="font-label text-label-lg text-light-secondary hover:underline"
                >
                  Post a job requirement →
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant py-gutter-lg">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
          <p className="font-body text-body-md text-light-on-surface-variant">
            LabourConnect · Transparent rule-based local matching
          </p>
          <div className="flex flex-wrap items-center gap-gutter-lg font-label text-label-md text-light-on-surface-variant">
            <button
              type="button"
              onClick={() => navigate({ name: 'find-jobs' })}
              className="hover:text-light-primary"
            >
              Find jobs
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'employer-dashboard' })}
              className="hover:text-light-primary"
            >
              Employer portal
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'notifications' })}
              className="hover:text-light-primary"
            >
              Notifications
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'admin-console' })}
              className="hover:text-light-primary"
            >
              Admin console
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
