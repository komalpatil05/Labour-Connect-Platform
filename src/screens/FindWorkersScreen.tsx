import { useState } from 'react';
import { EmployerHeader } from '../components/AppHeaders';
import { SafeImage } from '../components/SafeImage';
import { useLabourConnect } from '../store/LabourConnectContext';
import { WageBasis } from '../types';

function formatWageSuffix(basis: WageBasis): string {
  if (basis === 'Per task') return '/ task';
  if (basis === 'Per hour') return '/ hr';
  return '/ day';
}

export function FindWorkersScreen() {
  const { workers, jobs, navigate, inviteWorkerToJob } = useLabourConnect();
  const [skillFilter, setSkillFilter] = useState('all');
  const [locFilter, setLocFilter] = useState('all');
  const [invitedWorkers, setInvitedWorkers] = useState<Record<string, string>>({});
  const [selectedJobByWorker, setSelectedJobByWorker] = useState<Record<string, string>>({});

  const openEmployerJobs = jobs.filter((j) => j.isEmployerOwned && j.status === 'Open');
  const availableWorkers = workers.filter(
    (w) => w.available && w.accountState === 'Active'
  );

  const filteredWorkers = availableWorkers.filter((w) => {
    const matchSkill =
      skillFilter === 'all' ||
      w.skillCategory === skillFilter ||
      w.skills.some((s) => s.toLowerCase().includes(skillFilter.toLowerCase()));
    const matchLoc = locFilter === 'all' || w.taluka === locFilter;
    return matchSkill && matchLoc;
  });

  const handleInvite = (workerId: string) => {
    if (openEmployerJobs.length === 0) {
      navigate({ name: 'post-job' });
      return;
    }
    const targetJobId = selectedJobByWorker[workerId] ?? openEmployerJobs[0].id;
    inviteWorkerToJob(workerId, targetJobId);
    const job = openEmployerJobs.find((j) => j.id === targetJobId);
    setInvitedWorkers((prev) => ({
      ...prev,
      [workerId]: job?.title ?? 'Open job',
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <EmployerHeader activeTab="find-workers" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Find available workers
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Only active, available worker profiles appear here. Contact unlocks after job
              acceptance.
            </p>
          </div>
          <div className="flex flex-wrap gap-gutter-sm">
            <select
              aria-label="Filter by skill"
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
            >
              <option value="all">All skills</option>
              <option value="Irrigation">Farm Irrigation</option>
              <option value="Masonry">Masonry &amp; Plastering</option>
              <option value="Logistics">Warehouse Loading</option>
            </select>
            <select
              aria-label="Filter by location"
              value={locFilter}
              onChange={(e) => setLocFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
            >
              <option value="all">All locations</option>
              <option value="Nashik Taluka">Nashik Taluka</option>
              <option value="Baramati East">Baramati East</option>
            </select>
          </div>
        </div>

        {filteredWorkers.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <p className="font-headline text-title-lg text-light-on-surface">
              No available workers match these filters
            </p>
            <button
              type="button"
              onClick={() => {
                setSkillFilter('all');
                setLocFilter('all');
              }}
              className="px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {filteredWorkers.map((worker) => {
              const invitedJobTitle = invitedWorkers[worker.id];

              return (
                <article
                  key={worker.id}
                  className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <div className="flex items-center gap-gutter-md">
                      <SafeImage
                        src={worker.avatar}
                        alt={worker.name}
                        fallbackInitials={
                          worker.initials ?? worker.name.slice(0, 2).toUpperCase()
                        }
                        className="w-12 h-12 rounded-full object-cover border border-light-outline-variant text-title-md shrink-0"
                      />
                      <div>
                        <h2 className="font-headline text-title-lg text-light-on-surface">
                          {worker.name}
                        </h2>
                        <p className="font-label text-label-md text-light-secondary">
                          Available now · {worker.taluka}
                        </p>
                      </div>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {worker.skills.join(', ')} · {worker.experienceYears} years experience
                    </p>
                    {openEmployerJobs.length > 1 && !invitedJobTitle && (
                      <select
                        aria-label={`Select job to invite ${worker.name}`}
                        value={selectedJobByWorker[worker.id] ?? openEmployerJobs[0].id}
                        onChange={(e) =>
                          setSelectedJobByWorker((prev) => ({
                            ...prev,
                            [worker.id]: e.target.value,
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low font-body text-body-md"
                      >
                        {openEmployerJobs.map((j) => (
                          <option key={j.id} value={j.id}>
                            Invite to: {j.title}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                      ₹{worker.expectedWage} {formatWageSuffix(worker.wageBasis)}
                    </span>
                    {invitedJobTitle ? (
                      <span className="px-3 py-1.5 rounded-lg bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
                        Invited ✓
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleInvite(worker.id)}
                        className="px-3 py-1.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors whitespace-nowrap"
                      >
                        Invite to job
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
