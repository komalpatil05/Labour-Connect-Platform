export type UserRole = 'labourer' | 'employer' | 'admin';

export type JobCategory = 'Agriculture' | 'Construction' | 'Logistics' | 'Household';
export type WageBasis = 'Per day' | 'Per task' | 'Per hour';
export type JobStatus = 'Open' | 'Draft' | 'Closed';

export type ApplicationStatus =
  | 'submitted'
  | 'accepted'
  | 'rejected'
  | 'withdrawn'
  | 'completed';

export type ScreenRoute =
  | { name: 'landing' }
  | { name: 'auth'; mode?: 'signin' | 'register' }
  | { name: 'find-jobs' }
  | { name: 'job-detail'; jobId: string }
  | { name: 'my-applications' }
  | { name: 'labourer-profile' }
  | { name: 'employer-dashboard' }
  | { name: 'find-workers' }
  | { name: 'applicants'; jobId?: string }
  | { name: 'post-job'; jobId?: string }
  | { name: 'notifications' }
  | { name: 'admin-console' };

export interface JobPosting {
  id: string;
  code: string;
  title: string;
  category: JobCategory;
  location: string;
  distanceKm: number;
  wageAmount: number;
  wageBasis: WageBasis;
  startDate: string;
  endDate: string;
  dateLabel: string;
  workersNeeded: number;
  shiftHours: string;
  employerName: string;
  employerContactName: string;
  employerPhone: string;
  status: JobStatus;
  description: string;
  requiredSkills: string[];
  isEmployerOwned: boolean;
}

export interface WorkerProfile {
  id: string;
  name: string;
  shortName: string;
  phone: string;
  location: string;
  taluka: string;
  experienceYears: number;
  expectedWage: number;
  wageBasis: WageBasis;
  available: boolean;
  skills: string[];
  skillCategory: string;
  avatar?: string;
  initials?: string;
  accountState: 'Active' | 'Suspended';
  deactivationRequested?: boolean;
}

export interface JobApplication {
  id: string;
  jobId: string;
  workerId: string;
  workerName: string;
  workerSummary: string;
  workerExpectedWage: number;
  workerWageBasis: WageBasis;
  workerPhone: string;
  workerAvatar?: string;
  status: ApplicationStatus;
  appliedDate: string;
  dateRangeOverride?: string;
  workerConfirmed: boolean;
  employerConfirmed: boolean;
  rating?: number;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  timeAgo: string;
  unread: boolean;
  targetRoute: ScreenRoute;
  audience: 'all' | 'labourer' | 'employer';
}

export interface ModerationReport {
  id: string;
  entityLabel: string;
  reason: string;
  status: 'Open' | 'Under review' | 'Resolved' | 'Dismissed';
  jobId?: string;
}

export interface AuditLogEntry {
  id: string;
  timestampUtc: string;
  actor: string;
  action: string;
  reason: string;
}

export interface SessionState {
  signedIn: boolean;
  role: UserRole;
  userName: string;
  phone: string;
  email?: string;
  userId?: string;
}
