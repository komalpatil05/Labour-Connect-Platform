import React, { useEffect, useState } from 'react';
import { LabourerHeader } from '../components/AppHeaders';
import { SafeImage } from '../components/SafeImage';
import { CONTROLLED_SKILLS } from '../data/seedData';
import { useLabourConnect } from '../store/LabourConnectContext';
import { WageBasis } from '../types';

export function LabourerProfileScreen() {
  const { currentWorker, saveWorkerProfile, requestAccountDeactivation } = useLabourConnect();

  const [name, setName] = useState(currentWorker.name);
  const [phone, setPhone] = useState(currentWorker.phone);
  const [location, setLocation] = useState(currentWorker.location);
  const [experienceYears, setExperienceYears] = useState(currentWorker.experienceYears);
  const [expectedWage, setExpectedWage] = useState(currentWorker.expectedWage);
  const [wageBasis, setWageBasis] = useState<WageBasis>(currentWorker.wageBasis);
  const [available, setAvailable] = useState(currentWorker.available);
  const [selectedSkills, setSelectedSkills] = useState<string[]>(currentWorker.skills);
  const [savedNotice, setSavedNotice] = useState(false);
  const [deactConfirmOpen, setDeactConfirmOpen] = useState(false);

  useEffect(() => {
    setName(currentWorker.name);
    setPhone(currentWorker.phone);
  }, [currentWorker.name, currentWorker.phone]);

  const toggleSkill = (skill: string) => {
    setSavedNotice(false);
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const completenessFields = [
    Boolean(name.trim()),
    Boolean(phone.trim()),
    Boolean(location.trim()),
    experienceYears >= 0,
    expectedWage >= 100,
    selectedSkills.length > 0,
  ];
  const completenessPct = Math.round(
    (completenessFields.filter(Boolean).length / completenessFields.length) * 100
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveWorkerProfile({
      name,
      phone,
      location,
      experienceYears,
      expectedWage,
      wageBasis,
      available,
      skills: selectedSkills,
    });
    setSavedNotice(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <LabourerHeader activeTab="labourer-profile" />

      <main className="flex-1 max-w-4xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
        {/* Profile Completeness & Availability Banner */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <SafeImage
              src={currentWorker.avatar}
              alt={name}
              fallbackInitials={name.slice(0, 2).toUpperCase()}
              className="w-16 h-16 rounded-full object-cover border border-light-outline-variant text-title-md"
            />
            <div>
              <h1 className="font-headline text-headline-md text-light-on-surface">{name}</h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Profile completeness:{' '}
                <span className="font-mono text-light-secondary tabular-nums">
                  {completenessPct}%
                </span>{' '}
                · {location}
              </p>
              <div className="w-48 h-2 rounded-full bg-light-surface-container mt-2 overflow-hidden">
                <div
                  className="h-full bg-light-secondary transition-all"
                  style={{ width: `${completenessPct}%` }}
                />
              </div>
            </div>
          </div>

          <label className="flex items-center gap-gutter-sm p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant cursor-pointer">
            <input
              type="checkbox"
              checked={available}
              onChange={(e) => {
                setAvailable(e.target.checked);
                saveWorkerProfile({ available: e.target.checked });
              }}
              className="w-5 h-5 rounded text-light-secondary focus:ring-light-secondary"
            />
            <span className="font-label text-label-lg text-light-on-surface">
              Available for work
            </span>
          </label>
        </section>

        {/* Profile Form */}
        <form
          onSubmit={handleSave}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg"
        >
          <h2 className="font-headline text-title-lg text-light-on-surface">
            Skills, wage &amp; work preferences
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Full name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSavedNotice(false);
                }}
                className="w-full px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Mobile number (private until accepted)
              </span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setSavedNotice(false);
                }}
                className="w-full px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Home location / Taluka
              </span>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setSavedNotice(false);
                }}
                className="w-full px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Years of experience
              </span>
              <input
                type="number"
                min={0}
                max={50}
                required
                value={experienceYears}
                onChange={(e) => {
                  setExperienceYears(parseInt(e.target.value, 10) || 0);
                  setSavedNotice(false);
                }}
                className="w-full px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Expected wage (₹)
              </span>
              <input
                type="number"
                min={100}
                required
                value={expectedWage}
                onChange={(e) => {
                  setExpectedWage(parseInt(e.target.value, 10) || 100);
                  setSavedNotice(false);
                }}
                className="w-full px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Wage basis</span>
              <select
                value={wageBasis}
                onChange={(e) => {
                  setWageBasis(e.target.value as WageBasis);
                  setSavedNotice(false);
                }}
                className="w-full px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
              >
                <option value="Per day">Per day</option>
                <option value="Per task">Per task</option>
                <option value="Per hour">Per hour</option>
              </select>
            </label>
          </div>

          {/* Controlled Skill Taxonomy */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface">
              Selected skills (controlled list)
            </span>
            <div className="flex flex-wrap gap-gutter-sm">
              {CONTROLLED_SKILLS.slice(0, 4).map((skill) => {
                const active = selectedSkills.includes(skill);
                return (
                  <label
                    key={skill}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border font-label text-label-md cursor-pointer transition-colors ${
                      active
                        ? 'border-light-primary bg-light-surface-container-low text-light-primary'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() => toggleSkill(skill)}
                      className="rounded text-light-primary focus:ring-light-primary"
                    />
                    <span>{skill}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {deactConfirmOpen && (
            <div className="p-3 rounded-lg bg-light-error-container text-light-on-error-container flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-md">
                Confirm logging an account deactivation request for {name}?
              </span>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setDeactConfirmOpen(false)}
                  className="px-3 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    requestAccountDeactivation();
                    setDeactConfirmOpen(false);
                  }}
                  className="px-3 py-1 rounded bg-light-error text-light-on-error font-label text-label-md"
                >
                  Confirm request
                </button>
              </div>
            </div>
          )}

          {currentWorker.deactivationRequested && (
            <div className="p-3 rounded-lg bg-light-warning-container text-light-on-warning-container font-body text-body-md">
              Account deactivation request logged in admin queue.
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => setDeactConfirmOpen(true)}
              className="font-label text-label-md text-light-error hover:underline"
            >
              Request account deactivation
            </button>
            <div className="flex items-center gap-gutter-sm">
              {savedNotice && (
                <span className="font-label text-label-md text-light-secondary">
                  Profile saved!
                </span>
              )}
              <button
                type="submit"
                className="px-gutter-lg py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
              >
                Save profile
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
