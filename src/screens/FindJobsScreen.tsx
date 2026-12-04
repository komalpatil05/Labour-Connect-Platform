import { useState } from 'react';
import { LabourerHeader } from '../components/AppHeaders';
import { useLabourConnect } from '../store/LabourConnectContext';
import { WageBasis } from '../types';

function formatWageSuffix(basis: WageBasis): string {
  if (basis === 'Per task') return '/ task';
  if (basis === 'Per hour') return '/ hr';
  return '/ day';
}

export function FindJobsScreen() {
  const { jobs, currentWorker, navigate } = useLabourConnect();
  const [locationFilter, setLocationFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [minWageFilter, setMinWageFilter] = useState(0);

  const openJobs = jobs
    .filter((j) => j.status === 'Open')
    .sort((a, b) => a.distanceKm - b.distanceKm);

  const uniqueLocations = Array.from(new Set(openJobs.map((j) => j.location)));

  const filteredJobs = openJobs.filter((job) => {
    const matchLoc = locationFilter === 'all' || job.location === locationFilter;
    const matchCat = categoryFilter === 'all' || job.category === categoryFilter;
    const matchWage = job.wageAmount >= minWageFilter;
    return matchLoc && matchCat && matchWage;
  });

  const resetFilters = () => {
    setLocationFilter('all');
    setCategoryFilter('all');
    setMinWageFilter(0);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <LabourerHeader activeTab="find-jobs" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg md:py-gutter-xl">
        {/* Page Header */}
        <div className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-lg">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Open local jobs
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Rule-based matching sorted by distance and start date. Only published, open jobs
              appear here.
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span
              className={`px-3 py-1 rounded-full font-label text-label-md ${
                currentWorker.available
                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                  : 'bg-light-surface-container text-light-on-surface-variant'
              }`}
            >
              {currentWorker.available ? 'Available for work' : 'Not available'}
            </span>
            <button
              type="button"
              onClick={() => navigate({ name: 'labourer-profile' })}
              className="font-label text-label-md text-light-primary hover:underline"
            >
              Edit availability
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Rule-based Filter Sidebar */}
          <aside className="lg:col-span-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">Filters</h2>
              <button
                type="button"
                onClick={resetFilters}
                className="font-label text-label-md text-light-primary hover:underline"
              >
                Clear all
              </button>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Location / Taluka
              </span>
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                <option value="all">All nearby areas</option>
                {uniqueLocations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Work category</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                <option value="all">All categories</option>
                <option value="Agriculture">Agriculture</option>
                <option value="Construction">Construction</option>
                <option value="Logistics">Logistics</option>
                <option value="Household">Household &amp; Repair</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Minimum daily wage (₹)
              </span>
              <select
                value={minWageFilter}
                onChange={(e) => setMinWageFilter(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                <option value={0}>Any wage</option>
                <option value={600}>₹600+ / day</option>
                <option value={700}>₹700+ / day</option>
                <option value={800}>₹800+ / day</option>
              </select>
            </label>
          </aside>

          {/* Job Results */}
          <section className="lg:col-span-9 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <p className="font-label text-label-md text-light-on-surface-variant tabular-nums">
                Showing {filteredJobs.length} open job{filteredJobs.length === 1 ? '' : 's'}
              </p>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Sorted by: Nearest first
              </span>
            </div>

            {filteredJobs.length > 0 ? (
              <div className="grid grid-cols-1 gap-gutter-md">
                {filteredJobs.map((job) => (
                  <article
                    key={job.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"
                  >
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex flex-wrap items-center gap-gutter-sm">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-md ${
                            job.category === 'Agriculture'
                              ? 'bg-light-secondary-container text-light-on-secondary-container'
                              : 'bg-light-surface-container text-light-on-surface'
                          }`}
                        >
                          {job.category === 'Household' ? 'Household & Repair' : job.category}
                        </span>
                        <span className="font-label text-label-md text-light-on-surface-variant">
                          {job.location} · {job.distanceKm} km away
                        </span>
                      </div>

                      <h3 className="font-headline text-title-lg text-light-on-surface">
                        <button
                          type="button"
                          onClick={() => navigate({ name: 'job-detail', jobId: job.id })}
                          className="text-left hover:text-light-primary transition-colors"
                        >
                          {job.title}
                        </button>
                      </h3>

                      <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
                        {job.dateLabel} · {job.workersNeeded}{' '}
                        {job.workersNeeded === 1 ? 'worker' : 'workers'} needed · Employer:{' '}
                        {job.employerName}
                      </p>
                    </div>

                    <div className="flex md:flex-col items-center md:items-end justify-between gap-gutter-sm shrink-0">
                      <span className="font-mono text-title-md text-light-secondary tabular-nums">
                        ₹{job.wageAmount} {formatWageSuffix(job.wageBasis)}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate({ name: 'job-detail', jobId: job.id })}
                        className="px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap"
                      >
                        View &amp; apply
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-headline-lg text-light-outline"
                  aria-hidden="true"
                >
                  search_off
                </span>
                <h3 className="font-headline text-title-lg text-light-on-surface">
                  No open jobs match your filters
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Try clearing your location or wage filter to see all nearby listings.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-2 px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
                >
                  Clear filters
                </button>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
