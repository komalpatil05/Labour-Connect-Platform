export type ProfileRole = 'labour' | 'employer';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  mobile_number: string;
  role: ProfileRole;
  created_at: string;
}

export interface AuthUserSummary {
  id: string;
  email?: string;
}

export interface AuthSessionTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number | null;
}

export interface AuthResponseData {
  user: AuthUserSummary;
  profile: UserProfile;
  session: AuthSessionTokens;
  dashboardRoute: 'find-jobs' | 'employer-dashboard';
}

export interface RegisterResponseData {
  needsEmailConfirmation: boolean;
  email: string;
  user: AuthUserSummary;
  profile?: UserProfile;
  session?: AuthSessionTokens;
  dashboardRoute?: 'find-jobs' | 'employer-dashboard';
}

interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: {
    code?: string;
    message?: string;
    details?: Record<string, string>;
  };
}

export class ApiClientError extends Error {
  status: number;
  code: string;
  details?: Record<string, string>;

  constructor(
    status: number,
    message: string,
    code = 'API_ERROR',
    details?: Record<string, string>
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const rawApiBaseUrl = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api'
)
  .trim()
  .replace(/\/+$/, '');

export const API_BASE_URL = rawApiBaseUrl.endsWith('/api')
  ? rawApiBaseUrl
  : `${rawApiBaseUrl}/api`;

async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
    body?: unknown;
    accessToken?: string | null;
  } = {}
): Promise<T> {
  const { method = 'GET', body, accessToken } = options;
  const headers: Record<string, string> = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    const isRemoteHost =
      typeof window !== 'undefined' &&
      window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1';
    const pointsToLocalhost =
      API_BASE_URL.includes('://localhost') || API_BASE_URL.includes('://127.0.0.1');

    const message =
      isRemoteHost && pointsToLocalhost
        ? 'API base URL is not configured for production (still pointing to localhost). Set VITE_API_BASE_URL in Vercel and redeploy.'
        : 'Unable to reach the LabourConnect API server. Please ensure the backend service is running and CORS allows this origin.';

    throw new ApiClientError(0, message, 'NETWORK_ERROR');
  }

  let payload: ApiEnvelope<T> | null = null;
  try {
    payload = (await response.json()) as ApiEnvelope<T>;
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.success || payload.data === undefined) {
    const message =
      payload?.error?.message || `Request failed with status ${response.status}.`;
    const code = payload?.error?.code || 'API_ERROR';
    throw new ApiClientError(response.status, message, code, payload?.error?.details);
  }

  return payload.data;
}

export const authApi = {
  register: (payload: {
    fullName: string;
    email: string;
    mobileNumber: string;
    password: string;
    confirmPassword: string;
    role: ProfileRole;
  }) =>
    apiRequest<RegisterResponseData>('/auth/register', {
      method: 'POST',
      body: payload,
    }),

  login: (payload: { email: string; password: string }) =>
    apiRequest<AuthResponseData>('/auth/login', {
      method: 'POST',
      body: payload,
    }),

  refresh: (refreshToken: string) =>
    apiRequest<AuthResponseData>('/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
    }),

  logout: (accessToken: string | null) =>
    apiRequest<{ message: string }>('/auth/logout', {
      method: 'POST',
      accessToken,
    }),

  resendConfirmation: (email: string) =>
    apiRequest<{ email: string; message: string }>('/auth/resend-confirmation', {
      method: 'POST',
      body: { email },
    }),

  me: (accessToken: string) =>
    apiRequest<{
      user: AuthUserSummary;
      profile: UserProfile;
      dashboardRoute: 'find-jobs' | 'employer-dashboard';
    }>('/auth/me', {
      method: 'GET',
      accessToken,
    }),
};

export const profileApi = {
  get: (accessToken: string) =>
    apiRequest<{ profile: UserProfile }>('/profile', {
      method: 'GET',
      accessToken,
    }),

  update: (
    accessToken: string,
    payload: { fullName?: string; mobileNumber?: string }
  ) =>
    apiRequest<{ profile: UserProfile }>('/profile', {
      method: 'PATCH',
      accessToken,
      body: payload,
    }),
};
