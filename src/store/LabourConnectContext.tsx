import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppNotification,
  AuditLogEntry,
  JobApplication,
  JobPosting,
  ModerationReport,
  ScreenRoute,
  SessionState,
  UserRole,
  WorkerProfile,
} from '../types';
import {
  INITIAL_APPLICATIONS,
  INITIAL_AUDIT_LOG,
  INITIAL_JOBS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REPORTS,
  INITIAL_WORKERS,
} from '../data/seedData';

interface PersistedState {
  jobs: JobPosting[];
  workers: WorkerProfile[];
  applications: JobApplication[];
  notifications: AppNotification[];
  reports: ModerationReport[];
  auditLog: AuditLogEntry[];
  session: SessionState;
}

const STORAGE_KEY = 'labourconnect_state_v1';

function getDefaultState(): PersistedState {
  return {
    jobs: INITIAL_JOBS,
    workers: INITIAL_WORKERS,
    applications: INITIAL_APPLICATIONS,
    notifications: INITIAL_NOTIFICATIONS,
    reports: INITIAL_REPORTS,
    auditLog: INITIAL_AUDIT_LOG,
    session: {
      signedIn: true,
      role: 'labourer',
      userName: 'Ramesh Kulkarni',
      phone: '+91 98234 56789',
    },
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = getDefaultState();
    return {
      jobs: parsed.jobs?.length ? parsed.jobs : defaults.jobs,
      workers: parsed.workers?.length ? parsed.workers : defaults.workers,
      applications: parsed.applications ?? defaults.applications,
      notifications: parsed.notifications ?? defaults.notifications,
      reports: parsed.reports ?? defaults.reports,
      auditLog: parsed.auditLog ?? defaults.auditLog,
      session: parsed.session ?? defaults.session,
    };
  } catch {
    return getDefaultState();
  }
}

function formatDateRange(start: string, end: string): string {
  const s = new Date(`${start}T00:00:00`);
  const e = new Date(`${end}T00:00:00`);
  if (Number.isNaN(s.getTime())) return start;
  const fmt = (d: Date) =>
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  if (Number.isNaN(e.getTime()) || start === end) return fmt(s);
  return `${fmt(s)} – ${fmt(e)}`;
}

function nowUtcString(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

export function routeToHash(route: ScreenRoute): string {
  switch (route.name) {
    case 'landing':
      return '#/';
    case 'auth':
      return route.mode === 'register' ? '#/auth?mode=register' : '#/auth';
    case 'find-jobs':
      return '#/find-jobs';
    case 'job-detail':
      return `#/jobs/${encodeURIComponent(route.jobId)}`;
    case 'my-applications':
      return '#/my-applications';
    case 'labourer-profile':
      return '#/profile';
    case 'employer-dashboard':
      return '#/employer';
    case 'find-workers':
      return '#/employer/find-workers';
    case 'applicants':
      return route.jobId
        ? `#/employer/applicants/${encodeURIComponent(route.jobId)}`
        : '#/employer/applicants';
    case 'post-job':
      return route.jobId
        ? `#/employer/post-job/${encodeURIComponent(route.jobId)}`
        : '#/employer/post-job';
    case 'notifications':
      return '#/notifications';
    case 'admin-console':
      return '#/admin';
  }
}

export function parseHashToRoute(hash: string): ScreenRoute {
  const cleaned = hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = cleaned.split('?');
  const path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;

  if (path === '/' || path === '') return { name: 'landing' };
  if (path === '/auth') {
    const params = new URLSearchParams(queryPart || '');
    return {
      name: 'auth',
      mode: params.get('mode') === 'register' ? 'register' : 'signin',
    };
  }
  if (path === '/find-jobs') return { name: 'find-jobs' };
  if (path.startsWith('/jobs/')) {
    return { name: 'job-detail', jobId: decodeURIComponent(path.slice('/jobs/'.length)) };
  }
  if (path === '/my-applications') return { name: 'my-applications' };
  if (path === '/profile') return { name: 'labourer-profile' };
  if (path === '/employer') return { name: 'employer-dashboard' };
  if (path === '/employer/find-workers') return { name: 'find-workers' };
  if (path === '/employer/applicants') return { name: 'applicants' };
  if (path.startsWith('/employer/applicants/')) {
    return {
      name: 'applicants',
      jobId: decodeURIComponent(path.slice('/employer/applicants/'.length)),
    };
  }
  if (path === '/employer/post-job') return { name: 'post-job' };
  if (path.startsWith('/employer/post-job/')) {
    return {
      name: 'post-job',
      jobId: decodeURIComponent(path.slice('/employer/post-job/'.length)),
    };
  }
  if (path === '/notifications') return { name: 'notifications' };
  if (path === '/admin') return { name: 'admin-console' };
  return { name: 'landing' };
}

interface LabourConnectContextValue {
  route: ScreenRoute;
  navigate: (route: ScreenRoute) => void;
  jobs: JobPosting[];
  workers: WorkerProfile[];
  currentWorker: WorkerProfile;
  applications: JobApplication[];
  notifications: AppNotification[];
  reports: ModerationReport[];
  auditLog: AuditLogEntry[];
  session: SessionState;
  unreadNotificationsCount: number;
  applyToJob: (jobId: string) => boolean;
  withdrawApplication: (appId: string) => void;
  confirmWorkerCompletion: (appId: string) => void;
  rateCompletedJob: (appId: string, rating: number) => void;
  decideApplicant: (appId: string, decision: 'accepted' | 'rejected') => void;
  confirmEmployerCompletion: (appId: string) => void;
  saveWorkerProfile: (updates: Partial<WorkerProfile>) => void;
  requestAccountDeactivation: () => void;
  saveJobPosting: (
    data: Omit<JobPosting, 'id' | 'code' | 'dateLabel' | 'isEmployerOwned' | 'distanceKm'>,
    existingJobId?: string
  ) => JobPosting;
  inviteWorkerToJob: (workerId: string, jobId: string) => void;
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
  submitJobReport: (jobId: string, reason: string) => string;
  resolveReport: (reportId: string, action: 'Resolved' | 'Dismissed') => void;
  toggleUserSuspension: (workerId: string, reason: string) => void;
  toggleJobStatusAdmin: (jobId: string, reason: string) => void;
  signInOrRegister: (params: {
    mode: 'signin' | 'register';
    role: UserRole;
    name?: string;
    phone: string;
  }) => void;
  switchRoleView: (role: 'labourer' | 'employer') => void;
  signOut: () => void;
}

const LabourConnectContext = createContext<LabourConnectContextValue | null>(null);

export function LabourConnectProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [route, setRoute] = useState<ScreenRoute>(() =>
    parseHashToRoute(window.location.hash)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashToRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextRoute: ScreenRoute) => {
    const nextHash = routeToHash(nextRoute);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const currentWorker = useMemo(() => {
    return state.workers.find((w) => w.id === 'w-ramesh') ?? state.workers[0];
  }, [state.workers]);

  const unreadNotificationsCount = useMemo(() => {
    return state.notifications.filter((n) => n.unread).length;
  }, [state.notifications]);

  const applyToJob = (jobId: string): boolean => {
    const job = state.jobs.find((j) => j.id === jobId);
    if (!job) return false;
    const existing = state.applications.find(
      (a) => a.jobId === jobId && a.workerId === currentWorker.id && a.status !== 'withdrawn'
    );
    if (existing) return false;

    const newApp: JobApplication = {
      id: `app-${Date.now()}`,
      jobId,
      workerId: currentWorker.id,
      workerName: currentWorker.name,
      workerSummary: `${currentWorker.skills.slice(0, 2).join(', ')} · ${currentWorker.experienceYears} yrs exp · ${currentWorker.taluka}`,
      workerExpectedWage: currentWorker.expectedWage,
      workerWageBasis: currentWorker.wageBasis,
      workerPhone: currentWorker.phone,
      workerAvatar: currentWorker.avatar,
      status: 'submitted',
      appliedDate: 'Applied Today',
      workerConfirmed: false,
      employerConfirmed: false,
    };

    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: `New applicant for ${job.title}`,
      body: `${currentWorker.name} applied for your open job in ${job.location}.`,
      timeAgo: 'Just now',
      unread: true,
      targetRoute: { name: 'applicants', jobId: job.id },
      audience: 'employer',
    };

    setState((prev) => ({
      ...prev,
      applications: [newApp, ...prev.applications],
      notifications: [newNotif, ...prev.notifications],
    }));
    return true;
  };

  const withdrawApplication = (appId: string) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === appId && a.status === 'submitted' ? { ...a, status: 'withdrawn' } : a
      ),
    }));
  };

  const confirmWorkerCompletion = (appId: string) => {
    setState((prev) => {
      const target = prev.applications.find((a) => a.id === appId);
      const job = target ? prev.jobs.find((j) => j.id === target.jobId) : undefined;
      const nextApps = prev.applications.map((a) => {
        if (a.id !== appId) return a;
        const bothDone = a.employerConfirmed;
        return {
          ...a,
          workerConfirmed: true,
          status: bothDone ? ('completed' as const) : a.status,
        };
      });

      const notif: AppNotification | null =
        target && job
          ? {
              id: `notif-${Date.now()}`,
              title: `Worker confirmed completion: ${job.title}`,
              body: `${target.workerName} marked the work as completed. Confirm on your Applicants page.`,
              timeAgo: 'Just now',
              unread: true,
              targetRoute: { name: 'applicants', jobId: job.id },
              audience: 'employer',
            }
          : null;

      return {
        ...prev,
        applications: nextApps,
        notifications: notif ? [notif, ...prev.notifications] : prev.notifications,
      };
    });
  };

  const rateCompletedJob = (appId: string, rating: number) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) => (a.id === appId ? { ...a, rating } : a)),
    }));
  };

  const decideApplicant = (appId: string, decision: 'accepted' | 'rejected') => {
    setState((prev) => {
      const target = prev.applications.find((a) => a.id === appId);
      const job = target ? prev.jobs.find((j) => j.id === target.jobId) : undefined;

      const nextApps = prev.applications.map((a) =>
        a.id === appId ? { ...a, status: decision } : a
      );

      const notif: AppNotification | null =
        target && job
          ? {
              id: `notif-${Date.now()}`,
              title:
                decision === 'accepted'
                  ? `Application accepted: ${job.title}`
                  : `Application update: ${job.title}`,
              body:
                decision === 'accepted'
                  ? `${job.employerName} accepted your application. Employer contact is now unlocked.`
                  : `${job.employerName} selected other candidates for this shift.`,
              timeAgo: 'Just now',
              unread: true,
              targetRoute: { name: 'my-applications' },
              audience: 'labourer',
            }
          : null;

      return {
        ...prev,
        applications: nextApps,
        notifications: notif ? [notif, ...prev.notifications] : prev.notifications,
      };
    });
  };

  const confirmEmployerCompletion = (appId: string) => {
    setState((prev) => {
      const target = prev.applications.find((a) => a.id === appId);
      const job = target ? prev.jobs.find((j) => j.id === target.jobId) : undefined;

      const nextApps = prev.applications.map((a) => {
        if (a.id !== appId) return a;
        const bothDone = a.workerConfirmed;
        return {
          ...a,
          employerConfirmed: true,
          status: bothDone ? ('completed' as const) : a.status,
        };
      });

      const notif: AppNotification | null =
        target && job
          ? {
              id: `notif-${Date.now()}`,
              title: `Work completion confirmed: ${job.title}`,
              body: target.workerConfirmed
                ? `Both parties confirmed completion. You can now view or submit your rating.`
                : `${job.employerName} confirmed completion. Confirm in My Applications to close out.`,
              timeAgo: 'Just now',
              unread: true,
              targetRoute: { name: 'my-applications' },
              audience: 'labourer',
            }
          : null;

      return {
        ...prev,
        applications: nextApps,
        notifications: notif ? [notif, ...prev.notifications] : prev.notifications,
      };
    });
  };

  const saveWorkerProfile = (updates: Partial<WorkerProfile>) => {
    setState((prev) => {
      const updatedWorkers = prev.workers.map((w) => {
        if (w.id !== 'w-ramesh') return w;
        const nextName = updates.name ?? w.name;
        const parts = nextName.trim().split(/\s+/);
        const shortName =
          parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : parts[0] || w.shortName;
        const taluka = (updates.location ?? w.location).split(',')[0].trim() || w.taluka;
        return {
          ...w,
          ...updates,
          shortName,
          taluka,
        };
      });

      const ramesh = updatedWorkers.find((w) => w.id === 'w-ramesh');
      return {
        ...prev,
        workers: updatedWorkers,
        session:
          prev.session.role === 'labourer' && ramesh
            ? { ...prev.session, userName: ramesh.name, phone: ramesh.phone }
            : prev.session,
      };
    });
  };

  const requestAccountDeactivation = () => {
    setState((prev) => ({
      ...prev,
      workers: prev.workers.map((w) =>
        w.id === 'w-ramesh' ? { ...w, deactivationRequested: true } : w
      ),
      auditLog: [
        {
          id: `audit-${Date.now()}`,
          timestampUtc: nowUtcString(),
          actor: 'w-ramesh',
          action: 'deactivation_requested',
          reason: 'Worker requested account deactivation from profile settings',
        },
        ...prev.auditLog,
      ],
    }));
  };

  const saveJobPosting = (
    data: Omit<JobPosting, 'id' | 'code' | 'dateLabel' | 'isEmployerOwned' | 'distanceKm'>,
    existingJobId?: string
  ): JobPosting => {
    let savedJob: JobPosting | null = null;
    setState((prev) => {
      const dateLabel = formatDateRange(data.startDate, data.endDate);
      if (existingJobId) {
        const nextJobs = prev.jobs.map((j) => {
          if (j.id !== existingJobId) return j;
          savedJob = {
            ...j,
            ...data,
            dateLabel,
          };
          return savedJob;
        });
        return { ...prev, jobs: nextJobs };
      }

      const nextNum = 109 + prev.jobs.length;
      savedJob = {
        ...data,
        id: `job-${Date.now()}`,
        code: `LC-2026-${nextNum}`,
        dateLabel,
        distanceKm: 4,
        isEmployerOwned: true,
      };
      return {
        ...prev,
        jobs: [savedJob, ...prev.jobs],
      };
    });
    return savedJob!;
  };

  const inviteWorkerToJob = (workerId: string, jobId: string) => {
    const worker = state.workers.find((w) => w.id === workerId);
    const job = state.jobs.find((j) => j.id === jobId);
    if (!worker || !job) return;

    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: `Work invitation: ${job.title}`,
      body: `${job.employerName} invited ${worker.name} to apply for ${job.title} in ${job.location} (₹${job.wageAmount} / ${job.wageBasis.replace('Per ', '').toLowerCase()}).`,
      timeAgo: 'Just now',
      unread: true,
      targetRoute: { name: 'job-detail', jobId: job.id },
      audience: 'labourer',
    };

    setState((prev) => ({
      ...prev,
      notifications: [notif, ...prev.notifications],
    }));
  };

  const markNotificationRead = (notifId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notifId ? { ...n, unread: false } : n
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
    }));
  };

  const submitJobReport = (jobId: string, reason: string): string => {
    const job = state.jobs.find((j) => j.id === jobId);
    const reportId = `RPT-${906 + state.reports.length}`;
    const newReport: ModerationReport = {
      id: reportId,
      entityLabel: job ? `Job: ${job.code} (${job.title})` : `Job: ${jobId}`,
      reason: reason.trim() || 'Suspicious or inaccurate job listing',
      status: 'Open',
      jobId,
    };

    setState((prev) => ({
      ...prev,
      reports: [newReport, ...prev.reports],
      auditLog: [
        {
          id: `audit-${Date.now()}`,
          timestampUtc: nowUtcString(),
          actor: prev.session.userName,
          action: `report_submitted (${reportId})`,
          reason: newReport.reason,
        },
        ...prev.auditLog,
      ],
    }));

    return reportId;
  };

  const resolveReport = (reportId: string, action: 'Resolved' | 'Dismissed') => {
    setState((prev) => {
      const target = prev.reports.find((r) => r.id === reportId);
      const shouldCloseJob = action === 'Resolved' && target?.jobId;
      return {
        ...prev,
        reports: prev.reports.map((r) =>
          r.id === reportId ? { ...r, status: action } : r
        ),
        jobs: shouldCloseJob
          ? prev.jobs.map((j) =>
              j.id === target?.jobId ? { ...j, status: 'Closed' } : j
            )
          : prev.jobs,
        auditLog: [
          {
            id: `audit-${Date.now()}`,
            timestampUtc: nowUtcString(),
            actor: 'admin_01',
            action:
              action === 'Resolved'
                ? `report_resolved (${reportId})`
                : `report_dismissed (${reportId})`,
            reason:
              action === 'Resolved'
                ? `Resolved moderation queue item (${target?.entityLabel ?? reportId})`
                : `Dismissed moderation queue item (${target?.entityLabel ?? reportId})`,
          },
          ...prev.auditLog,
        ],
      };
    });
  };

  const toggleUserSuspension = (workerId: string, reason: string) => {
    setState((prev) => {
      const target = prev.workers.find((w) => w.id === workerId);
      if (!target) return prev;
      const nextAccountState = target.accountState === 'Active' ? 'Suspended' : 'Active';
      return {
        ...prev,
        workers: prev.workers.map((w) =>
          w.id === workerId ? { ...w, accountState: nextAccountState } : w
        ),
        auditLog: [
          {
            id: `audit-${Date.now()}`,
            timestampUtc: nowUtcString(),
            actor: 'admin_01',
            action:
              nextAccountState === 'Suspended'
                ? `user_suspended (${target.name})`
                : `user_reinstated (${target.name})`,
            reason: reason.trim(),
          },
          ...prev.auditLog,
        ],
      };
    });
  };

  const toggleJobStatusAdmin = (jobId: string, reason: string) => {
    setState((prev) => {
      const target = prev.jobs.find((j) => j.id === jobId);
      if (!target) return prev;
      const nextStatus = target.status === 'Closed' ? 'Open' : 'Closed';
      return {
        ...prev,
        jobs: prev.jobs.map((j) => (j.id === jobId ? { ...j, status: nextStatus } : j)),
        auditLog: [
          {
            id: `audit-${Date.now()}`,
            timestampUtc: nowUtcString(),
            actor: 'admin_01',
            action:
              nextStatus === 'Closed'
                ? `job_closed (${target.code})`
                : `job_reopened (${target.code})`,
            reason: reason.trim(),
          },
          ...prev.auditLog,
        ],
      };
    });
  };

  const signInOrRegister = ({
    mode,
    role,
    name,
    phone,
  }: {
    mode: 'signin' | 'register';
    role: UserRole;
    name?: string;
    phone: string;
  }) => {
    setState((prev) => {
      const trimmedName =
        name?.trim() ||
        (role === 'employer' ? 'Deshmukh Farms' : currentWorker.name);

      let nextWorkers = prev.workers;
      if (role === 'labourer' && mode === 'register' && name?.trim()) {
        const parts = trimmedName.split(/\s+/);
        const shortName =
          parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : parts[0];
        nextWorkers = prev.workers.map((w) =>
          w.id === 'w-ramesh' ? { ...w, name: trimmedName, shortName, phone } : w
        );
      }

      return {
        ...prev,
        workers: nextWorkers,
        session: {
          signedIn: true,
          role,
          userName: trimmedName,
          phone,
        },
      };
    });

    if (role === 'labourer') {
      navigate(mode === 'register' ? { name: 'labourer-profile' } : { name: 'find-jobs' });
    } else {
      navigate({ name: 'employer-dashboard' });
    }
  };

  const switchRoleView = (role: 'labourer' | 'employer') => {
    setState((prev) => ({
      ...prev,
      session: {
        ...prev.session,
        role,
        userName: role === 'employer' ? 'Deshmukh Farms' : currentWorker.name,
      },
    }));
    navigate(role === 'employer' ? { name: 'employer-dashboard' } : { name: 'find-jobs' });
  };

  const signOut = () => {
    setState((prev) => ({
      ...prev,
      session: {
        ...prev.session,
        signedIn: false,
      },
    }));
    navigate({ name: 'auth', mode: 'signin' });
  };

  return (
    <LabourConnectContext.Provider
      value={{
        route,
        navigate,
        jobs: state.jobs,
        workers: state.workers,
        currentWorker,
        applications: state.applications,
        notifications: state.notifications,
        reports: state.reports,
        auditLog: state.auditLog,
        session: state.session,
        unreadNotificationsCount,
        applyToJob,
        withdrawApplication,
        confirmWorkerCompletion,
        rateCompletedJob,
        decideApplicant,
        confirmEmployerCompletion,
        saveWorkerProfile,
        requestAccountDeactivation,
        saveJobPosting,
        inviteWorkerToJob,
        markNotificationRead,
        markAllNotificationsRead,
        submitJobReport,
        resolveReport,
        toggleUserSuspension,
        toggleJobStatusAdmin,
        signInOrRegister,
        switchRoleView,
        signOut,
      }}
    >
      {children}
    </LabourConnectContext.Provider>
  );
}

export function useLabourConnect() {
  const ctx = useContext(LabourConnectContext);
  if (!ctx) {
    throw new Error('useLabourConnect must be used inside LabourConnectProvider');
  }
  return ctx;
}
