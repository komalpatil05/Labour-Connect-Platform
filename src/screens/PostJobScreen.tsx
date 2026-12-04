import React, { useState } from 'react';
import { useLabourConnect } from '../store/LabourConnectContext';
import { JobCategory, JobStatus, WageBasis } from '../types';

export function PostJobScreen({ editJobId }: { editJobId?: string }) {
  const { jobs, navigate, saveJobPosting } = useLabourConnect();
  const existing = editJobId ? jobs.find((j) => j.id === editJobId) : undefined;

  const [title, setTitle] = useState(existing?.title ?? 'Greenhouse Polyhouse Maintenance');
  const [category, setCategory] = useState<JobCategory>(existing?.category ?? 'Agriculture');
  const [location, setLocation] = useState(existing?.location ?? 'Nashik Taluka');
  const [startDate, setStartDate] = useState(existing?.startDate ?? '2026-12-10');
  const [endDate, setEndDate] = useState(existing?.endDate ?? '2026-12-12');
  const [wageAmount, setWageAmount] = useState(existing?.wageAmount ?? 700);
  const [wageBasis, setWageBasis] = useState<WageBasis>(existing?.wageBasis ?? 'Per day');
  const [workersNeeded, setWorkersNeeded] = useState(existing?.workersNeeded ?? 2);
  const [description, setDescription] = useState(
    existing?.description ??
      'Repairing shade-net clips and clearing side drainage channels. Ladders and tools provided on site.'
  );

  const handleSave = (status: JobStatus) => {
    saveJobPosting(
      {
        title,
        category,
        location,
        wageAmount,
        wageBasis,
        startDate,
        endDate,
        workersNeeded,
        shiftHours: existing?.shiftHours ?? '08:00 – 17:00',
        employerName: existing?.employerName ?? 'Deshmukh Farms',
        employerContactName: existing?.employerContactName ?? 'Sharad Deshmukh',
        employerPhone: existing?.employerPhone ?? '+91 98230 11442',
        status,
        description,
        requiredSkills: existing?.requiredSkills ?? [category, 'Site work'],
      },
      existing?.id
    );
    navigate({ name: 'employer-dashboard' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSave('Open');
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Contextual Task Flow Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-4xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate({ name: 'employer-dashboard' })}
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface hover:text-light-primary transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to dashboard</span>
          </button>
          <span className="font-label text-label-md text-light-on-surface-variant">
            {existing ? `Editing ${existing.code}` : 'New job requirement'}
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg md:py-gutter-xl">
        <form
          onSubmit={handleSubmit}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg"
        >
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {existing ? 'Update job posting' : 'Post a local job'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Provide clear wage, schedule, and location details so suitable workers can apply.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs md:col-span-2">
              <span className="font-label text-label-md text-light-on-surface">Job title</span>
              <input
                type="text"
                required
                placeholder="e.g. Greenhouse Polyhouse Maintenance"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Work category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as JobCategory)}
                className="w-full px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
              >
                <option value="Agriculture">Agriculture</option>
                <option value="Construction">Construction</option>
                <option value="Logistics">Logistics</option>
                <option value="Household">Household &amp; Repair</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Work location / Taluka
              </span>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Start date</span>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">End date</span>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Wage amount (₹)
              </span>
              <input
                type="number"
                min={100}
                required
                value={wageAmount}
                onChange={(e) => setWageAmount(parseInt(e.target.value, 10) || 100)}
                className="w-full px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Wage basis</span>
              <select
                value={wageBasis}
                onChange={(e) => setWageBasis(e.target.value as WageBasis)}
                className="w-full px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
              >
                <option value="Per day">Per day</option>
                <option value="Per task">Per task</option>
                <option value="Per hour">Per hour</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Workers needed
              </span>
              <input
                type="number"
                min={1}
                max={50}
                required
                value={workersNeeded}
                onChange={(e) => setWorkersNeeded(parseInt(e.target.value, 10) || 1)}
                className="w-full px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs md:col-span-2">
              <span className="font-label text-label-md text-light-on-surface">
                Work description &amp; tools provided
              </span>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => handleSave('Draft')}
              className="px-gutter-md py-2.5 rounded-lg border border-light-outline-variant font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low transition-colors"
            >
              Save as draft
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
            >
              Publish job
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
