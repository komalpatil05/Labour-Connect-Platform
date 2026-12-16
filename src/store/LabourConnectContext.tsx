import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppNotification,
  AuditLogEntry,
  JobApplication,
  JobPosting,
  ModerationReport,
  ScreenRoute,
  SessionState,
  WorkerProfile,
} from '../types';
import {
  ApiClientError,
  authApi,
  AuthSessionTokens,
  AuthUserSummary,
  profileApi,
  ProfileRole,
  UserProfile,
} from '../lib/api';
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
}

export interface AuthNotice {
  type: 'info' | 'error' | 'success';
  message: string;
}

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  needsEmailConfirmation?: boolean;
  email?: string;
}

const STORAGE_KEY = 'labourconnect_state_v1';
const AUTH_TOKENS_STORAGE_KEY = 'labourconnect_auth_tokens_v1';

function loadAuthTokens(): AuthSessionTokens | null {
  try {
    const raw = localStorage.getItem(AUTH_TOKENS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthSessionTokens>;
    if (!parsed.accessToken || !parsed.refreshToken) return null;
    return {
      accessToken: parsed.accessToken,
      refreshToken: parsed.refreshToken,
      expiresAt: typeof parsed.expiresAt === 'number' ? parsed.expiresAt : null,
    };
  } catch {
    return null;
  }
}

function saveAuthTokens(tokens: AuthSessionTokens | null) {
  try {
    if (!tokens) {
      localStorage.removeItem(AUTH_TOKENS_STORAGE_KEY);
    } else {
      localStorage.setItem(AUTH_TOKENS_STORAGE_KEY, JSON.stringify(tokens));
    }
  } catch {
    // Ignore storage quota errors
  }
}

function getDefaultState(): PersistedState {
  return {
    jobs: INITIAL_JOBS,
    workers: INITIAL_WORKERS,
    applications: INITIAL_APPLICATIONS,
    notifications: INITIAL_NOTIFICATIONS,
    reports: INITIAL_REPORTS,
    auditLog: INITIAL_AUDIT_LOG,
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
    };
  } catch {
    return getDefaultState();
  }
}

export function getDashboardRouteForRole(role: ProfileRole): ScreenRoute {
  return role === 'employer' ? { name: 'employer-dashboard' } : { name: 'find-jobs' };
}

function isProtectedRouteName(name: ScreenRoute['name']): boolean {
  return name !== 'landing' && name !== 'auth' && name !== 'admin-console';
}

function isLabourOnlyRoute(name: ScreenRoute['name']): boolean {
  return (
    name === 'find-jobs' ||
    name === 'job-detail' ||
    name === 'my-applications' ||
    name === 'labourer-profile'
  );
}

function isEmployerOnlyRoute(name: ScreenRoute['name']): boolean {
  return (
    name === 'employer-dashboard' ||
    name === 'find-workers' ||
    name === 'applicants' ||
    name === 'post-job'
  );
}

function mapAuthErrorMessage(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Invalid email address or password. Please check your credentials and try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address before signing in. Check your inbox or resend the confirmation email.';
  }
  if (
    lower.includes('already registered') ||
    lower.includes('already exists') ||
    lower.includes('user_already_exists')
  ) {
    return 'An account with this email address is already registered. Please sign in instead.';
  }
  if (lower.includes('email rate limit') || lower.includes('over_email_send_rate_limit')) {
    return 'Email confirmation rate limit reached on Supabase. Please wait a bit before trying again, or configure custom SMTP / disable email confirmation in Supabase Auth settings.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  return message;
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
  authLoading: boolean;
  authUser: AuthUserSummary | null;
  profile: UserProfile | null;
  authNotice: AuthNotice | null;
  clearAuthNotice: () => void;
  unreadNotificationsCount: number;
  applyToJob: (jobId: string) => boolean;
  withdrawApplication: (appId: string) => void;
  confirmWorkerCompletion: (appId: string) => void;
  rateCompletedJob: (appId: string, rating: number) => void;
  decideApplicant: (appId: string, decision: 'accepted' | 'rejected') => void;
  confirmEmployerCompletion: (appId: string) => void;
  saveWorkerProfile: (updates: Partial<WorkerProfile>) => Promise<void>;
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
  signUpWithEmail: (params: {
    fullName: string;
    email: string;
    mobileNumber: string;
    password: string;
    confirmPassword: string;
    role: ProfileRole;
  }) => Promise<AuthActionResult>;
  signInWithEmail: (params: {
    email: string;
    password: string;
  }) => Promise<AuthActionResult>;
  resendConfirmationEmail: (email: string) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
}

const LabourConnectContext = createContext<LabourConnectContextValue | null>(null);

export function LabourConnectProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [route, setRoute] = useState<ScreenRoute>(() =>
    parseHashToRoute(window.location.hash)
  );
  const [authLoading, setAuthLoading] = useState(true);
  const [authTokens, setAuthTokens] = useState<AuthSessionTokens | null>(() => loadAuthTokens());
  const [authUser, setAuthUser] = useState<AuthUserSummary | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authNotice, setAuthNotice] = useState<AuthNotice | null>(null);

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

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const stored = loadAuthTokens();
      if (!stored) {
        if (active) {
          setAuthUser(null);
          setProfile(null);
          setAuthLoading(false);
        }
        return;
      }

      const nowSeconds = Math.floor(Date.now() / 1000);
      const isExpiringSoon =
        stored.expiresAt !== null && stored.expiresAt <= nowSeconds + 30;

      if (!isExpiringSoon) {
        try {
          const meData = await authApi.me(stored.accessToken);
          if (!active) return;
          setAuthTokens(stored);
          setAuthUser(meData.user);
          setProfile(meData.profile);
          setAuthLoading(false);
          return;
        } catch (err) {
          if (err instanceof ApiClientError && err.status !== 401) {
            if (active) setAuthLoading(false);
            return;
          }
        }
      }

      try {
        const refreshed = await authApi.refresh(stored.refreshToken);
        if (!active) return;
        saveAuthTokens(refreshed.session);
        setAuthTokens(refreshed.session);
        setAuthUser(refreshed.user);
        setProfile(refreshed.profile);
      } catch {
        if (!active) return;
        saveAuthTokens(null);
        setAuthTokens(null);
        setAuthUser(null);
        setProfile(null);
        setAuthNotice({
          type: 'error',
          message: 'Your session has expired. Please sign in again.',
        });
      } finally {
        if (active) setAuthLoading(false);
      }
    };

    void restoreSession();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!authUser) {
      if (isProtectedRouteName(route.name)) {
        setAuthNotice((prev) =>
          prev ?? {
            type: 'info',
            message: 'Please sign in to access your dashboard.',
          }
        );
        navigate({ name: 'auth', mode: 'signin' });
      }
      return;
    }

    if (!profile) return;

    if (route.name === 'auth') {
      navigate(getDashboardRouteForRole(profile.role));
      return;
    }

    if (profile.role === 'labour' && isEmployerOnlyRoute(route.name)) {
      navigate({ name: 'find-jobs' });
      return;
    }

    if (profile.role === 'employer' && isLabourOnlyRoute(route.name)) {
      navigate({ name: 'employer-dashboard' });
    }
  }, [authLoading, authUser, profile, route.name]);

  const session: SessionState = useMemo(() => {
    if (!authUser || !profile) {
      return {
        signedIn: false,
        role: 'labourer',
        userName: '',
        phone: '',
      };
    }

    return {
      signedIn: true,
      role: profile.role === 'employer' ? 'employer' : 'labourer',
      userName: profile.full_name || authUser.email || 'User',
      phone: profile.mobile_number || '',
      email: profile.email || authUser.email,
      userId: authUser.id,
    };
  }, [authUser, profile]);

  const currentWorker = useMemo(() => {
    const base = state.workers.find((w) => w.id === 'w-ramesh') ?? state.workers[0];
    if (profile && profile.role === 'labour') {
      const parts = profile.full_name.trim().split(/\s+/);
      const shortName =
        parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : parts[0] || base.shortName;
      return {
        ...base,
        name: profile.full_name,
        shortName,
        phone: profile.mobile_number || base.phone,
      };
    }
    return base;
  }, [state.workers, profile]);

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

  const saveWorkerProfile = async (updates: Partial<WorkerProfile>) => {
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

      return {
        ...prev,
        workers: updatedWorkers,
      };
    });

    if (authTokens && profile && (updates.name !== undefined || updates.phone !== undefined)) {
      try {
        const res = await profileApi.update(authTokens.accessToken, {
          ...(updates.name !== undefined ? { fullName: updates.name.trim() } : {}),
          ...(updates.phone !== undefined ? { mobileNumber: updates.phone.trim() } : {}),
        });
        setProfile(res.profile);
      } catch (err) {
        if (err instanceof ApiClientError && err.status === 401) {
          saveAuthTokens(null);
          setAuthTokens(null);
          setAuthUser(null);
          setProfile(null);
          setAuthNotice({
            type: 'error',
            message: 'Your session has expired. Please sign in again.',
          });
          navigate({ name: 'auth', mode: 'signin' });
        }
      }
    }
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
          actor: session.userName || 'User',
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

  const clearAuthNotice = () => setAuthNotice(null);

  const signUpWithEmail = async ({
    fullName,
    email,
    mobileNumber,
    password,
    confirmPassword,
    role,
  }: {
    fullName: string;
    email: string;
    mobileNumber: string;
    password: string;
    confirmPassword: string;
    role: ProfileRole;
  }): Promise<AuthActionResult> => {
    try {
      const result = await authApi.register({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        mobileNumber: mobileNumber.trim(),
        password,
        confirmPassword,
        role,
      });

      if (!result.needsEmailConfirmation && result.session && result.profile) {
        setAuthNotice(null);
        saveAuthTokens(result.session);
        setAuthTokens(result.session);
        setAuthUser(result.user);
        setProfile(result.profile);
        navigate(getDashboardRouteForRole(result.profile.role));
        return { ok: true, needsEmailConfirmation: false, email: result.email };
      }

      return {
        ok: true,
        needsEmailConfirmation: true,
        email: result.email,
      };
    } catch (err) {
      const msg =
        err instanceof Error
          ? mapAuthErrorMessage(err.message)
          : 'Unable to register right now.';
      return { ok: false, error: msg };
    }
  };

  const signInWithEmail = async ({
    email,
    password,
  }: {
    email: string;
    password: string;
  }): Promise<AuthActionResult> => {
    const normalizedEmail = email.trim().toLowerCase();
    try {
      const result = await authApi.login({
        email: normalizedEmail,
        password,
      });

      setAuthNotice(null);
      saveAuthTokens(result.session);
      setAuthTokens(result.session);
      setAuthUser(result.user);
      setProfile(result.profile);
      navigate(getDashboardRouteForRole(result.profile.role));
      return { ok: true, email: normalizedEmail };
    } catch (err) {
      if (err instanceof ApiClientError) {
        return {
          ok: false,
          error: mapAuthErrorMessage(err.message),
          needsEmailConfirmation: err.code === 'EMAIL_NOT_CONFIRMED',
          email: normalizedEmail,
        };
      }
      return {
        ok: false,
        error: 'Unable to establish an authenticated session.',
      };
    }
  };

  const resendConfirmationEmail = async (email: string): Promise<AuthActionResult> => {
    const normalizedEmail = email.trim().toLowerCase();
    try {
      await authApi.resendConfirmation(normalizedEmail);
      return { ok: true, email: normalizedEmail };
    } catch (err) {
      const msg =
        err instanceof Error
          ? mapAuthErrorMessage(err.message)
          : 'Unable to resend confirmation email right now.';
      return { ok: false, error: msg };
    }
  };

  const signOut = async () => {
    const token = authTokens?.accessToken ?? null;
    try {
      await authApi.logout(token);
    } catch {
      // Clear local session state even if server logout fails or token expired
    }
    saveAuthTokens(null);
    setAuthTokens(null);
    setAuthUser(null);
    setProfile(null);
    setAuthNotice({
      type: 'success',
      message: 'You have been signed out successfully.',
    });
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
        session,
        authLoading,
        authUser,
        profile,
        authNotice,
        clearAuthNotice,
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
        signUpWithEmail,
        signInWithEmail,
        resendConfirmationEmail,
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
