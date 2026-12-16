import React, { useEffect, useState } from 'react';
import { ProfileRole } from '../lib/api';
import { useLabourConnect } from '../store/LabourConnectContext';

interface FormErrors {
  fullName?: string;
  email?: string;
  mobileNumber?: string;
  password?: string;
  confirmPassword?: string;
  role?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateMobileNumber(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'Mobile number is required.';
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    return 'Enter a valid mobile number (10 to 15 digits).';
  }
  return undefined;
}

export function SignInRegisterScreen({
  initialMode = 'signin',
}: {
  initialMode?: 'signin' | 'register';
}) {
  const {
    navigate,
    signUpWithEmail,
    signInWithEmail,
    resendConfirmationEmail,
    authNotice,
    clearAuthNotice,
  } = useLabourConnect();

  const [mode, setMode] = useState<'signin' | 'register'>(initialMode);
  const [role, setRole] = useState<ProfileRole>('labour');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [banner, setBanner] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
    resendEmail?: string;
  } | null>(null);

  useEffect(() => {
    setMode(initialMode);
    setFieldErrors({});
  }, [initialMode]);

  useEffect(() => {
    if (authNotice) {
      setBanner({ type: authNotice.type, message: authNotice.message });
    }
  }, [authNotice]);

  const isReg = mode === 'register';

  const switchMode = (nextMode: 'signin' | 'register') => {
    setMode(nextMode);
    setFieldErrors({});
    setBanner(null);
    clearAuthNotice();
    navigate({ name: 'auth', mode: nextMode });
  };

  const validateForm = (): boolean => {
    const errors: FormErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    if (isReg) {
      if (!fullName.trim()) {
        errors.fullName = 'Full name is required.';
      } else if (fullName.trim().length < 2) {
        errors.fullName = 'Full name must be at least 2 characters.';
      }

      const mobileErr = validateMobileNumber(mobileNumber);
      if (mobileErr) {
        errors.mobileNumber = mobileErr;
      }

      if (!confirmPassword) {
        errors.confirmPassword = 'Please confirm your password.';
      } else if (password !== confirmPassword) {
        errors.confirmPassword = 'Passwords do not match.';
      }

      if (role !== 'labour' && role !== 'employer') {
        errors.role = 'Please select Labour or Employer.';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    clearAuthNotice();

    if (!validateForm()) return;

    setSubmitting(true);
    try {
      if (isReg) {
        const result = await signUpWithEmail({
          fullName,
          email,
          mobileNumber,
          password,
          confirmPassword,
          role,
        });

        if (!result.ok) {
          setBanner({
            type: 'error',
            message: result.error ?? 'Could not create your account. Please try again.',
          });
          return;
        }

        if (result.needsEmailConfirmation) {
          setBanner({
            type: 'success',
            message: `Account created for ${result.email}. Please check your email inbox and confirm your address before signing in.`,
            resendEmail: result.email,
          });
          setPassword('');
          setConfirmPassword('');
          setMode('signin');
        }
      } else {
        const result = await signInWithEmail({ email, password });

        if (!result.ok) {
          setBanner({
            type: 'error',
            message: result.error ?? 'Sign in failed. Please check your credentials.',
            resendEmail: result.needsEmailConfirmation ? result.email : undefined,
          });
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendConfirmation = async (targetEmail: string) => {
    setResending(true);
    try {
      const res = await resendConfirmationEmail(targetEmail);
      if (res.ok) {
        setBanner({
          type: 'success',
          message: `Confirmation email resent to ${targetEmail}. Please check your inbox and spam folder.`,
          resendEmail: targetEmail,
        });
      } else {
        setBanner({
          type: 'error',
          message: res.error ?? 'Unable to resend confirmation email right now.',
          resendEmail: targetEmail,
        });
      }
    } finally {
      setResending(false);
    }
  };

  const bannerStyles =
    banner?.type === 'success'
      ? 'bg-light-secondary-container border-light-secondary text-light-on-secondary-container'
      : banner?.type === 'info'
        ? 'bg-light-surface-container border-light-outline-variant text-light-on-surface'
        : 'bg-light-error-container border-light-error text-light-on-error-container';

  const inputClass = (hasError?: string) =>
    `w-full px-gutter-md py-2.5 rounded-lg bg-light-surface-container-lowest border text-light-on-surface font-body text-body-md transition-colors focus:ring-1 ${
      hasError
        ? 'border-light-error focus:border-light-error focus:ring-light-error'
        : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate({ name: 'landing' })}
            className="flex items-center gap-gutter-sm shrink-0"
          >
            <span className="w-9 h-9 rounded-lg bg-light-primary text-light-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                handshake
              </span>
            </span>
            <span className="font-headline text-title-lg text-light-on-surface">LabourConnect</span>
          </button>

          <button
            type="button"
            onClick={() => navigate({ name: 'landing' })}
            className="inline-flex items-center gap-1 font-label text-label-lg text-light-on-surface-variant hover:text-light-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to home</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-gutter-md py-gutter-lg md:py-gutter-xl">
        <div className="w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
          {/* Mode Switcher */}
          <div
            className="grid grid-cols-2 p-1 rounded-lg bg-light-surface-container-low border border-light-outline-variant"
            role="tablist"
            aria-label="Authentication mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isReg}
              onClick={() => switchMode('signin')}
              className={`py-2 rounded-md font-label text-label-lg transition-colors ${
                !isReg
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isReg}
              onClick={() => switchMode('register')}
              className={`py-2 rounded-md font-label text-label-lg transition-colors ${
                isReg
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Create account
            </button>
          </div>

          <div>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              {isReg ? 'Create your LabourConnect account' : 'Sign in to LabourConnect'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              {isReg
                ? 'Register as a Labourer or Employer using your email and mobile number.'
                : 'Enter your registered email address and password to access your dashboard.'}
            </p>
          </div>

          {banner && (
            <div
              role="alert"
              className={`p-3 rounded-lg border font-body text-body-md flex flex-col gap-2 ${bannerStyles}`}
            >
              <div className="flex items-start gap-2">
                <span className="material-symbols-outlined text-title-md shrink-0 mt-0.5" aria-hidden="true">
                  {banner.type === 'success'
                    ? 'check_circle'
                    : banner.type === 'info'
                      ? 'info'
                      : 'error'}
                </span>
                <span>{banner.message}</span>
              </div>
              {banner.resendEmail && (
                <div>
                  <button
                    type="button"
                    disabled={resending}
                    onClick={() => handleResendConfirmation(banner.resendEmail!)}
                    className="font-label text-label-md underline hover:opacity-80 disabled:opacity-50"
                  >
                    {resending ? 'Sending confirmation email...' : 'Resend confirmation email'}
                  </button>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
            {isReg && (
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Select your role
                </span>
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setRole('labour');
                      setFieldErrors((prev) => ({ ...prev, role: undefined }));
                    }}
                    className={`p-3 rounded-lg text-left flex flex-col gap-1 transition-colors ${
                      role === 'labour'
                        ? 'border-2 border-light-primary bg-light-surface-container-low'
                        : 'border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                      engineering
                    </span>
                    <span className="font-label text-label-lg text-light-on-surface">Labour</span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Find local work
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRole('employer');
                      setFieldErrors((prev) => ({ ...prev, role: undefined }));
                    }}
                    className={`p-3 rounded-lg text-left flex flex-col gap-1 transition-colors ${
                      role === 'employer'
                        ? 'border-2 border-light-secondary bg-light-surface-container-low'
                        : 'border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-light-secondary"
                      aria-hidden="true"
                    >
                      agriculture
                    </span>
                    <span className="font-label text-label-lg text-light-on-surface">Employer</span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Post jobs &amp; hire
                    </span>
                  </button>
                </div>
                {fieldErrors.role && (
                  <p className="font-label text-label-sm text-light-error">{fieldErrors.role}</p>
                )}
              </div>
            )}

            {isReg && (
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">Full name</span>
                <input
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (fieldErrors.fullName) {
                      setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
                    }
                  }}
                  placeholder={role === 'labour' ? 'e.g. Ramesh Kulkarni' : 'e.g. Deshmukh Farms'}
                  className={inputClass(fieldErrors.fullName)}
                />
                {fieldErrors.fullName && (
                  <span className="font-label text-label-sm text-light-error">
                    {fieldErrors.fullName}
                  </span>
                )}
              </label>
            )}

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Email address</span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-title-md text-light-outline absolute left-3 pointer-events-none"
                  aria-hidden="true"
                >
                  mail
                </span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  placeholder="you@example.com"
                  className={`${inputClass(fieldErrors.email)} pl-10`}
                />
              </div>
              {fieldErrors.email && (
                <span className="font-label text-label-sm text-light-error">
                  {fieldErrors.email}
                </span>
              )}
            </label>

            {isReg && (
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Mobile number
                </span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined text-title-md text-light-outline absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  >
                    call
                  </span>
                  <input
                    type="tel"
                    required
                    autoComplete="tel"
                    inputMode="tel"
                    value={mobileNumber}
                    onChange={(e) => {
                      setMobileNumber(e.target.value);
                      if (fieldErrors.mobileNumber) {
                        setFieldErrors((prev) => ({ ...prev, mobileNumber: undefined }));
                      }
                    }}
                    placeholder="+91 98234 56789"
                    className={`${inputClass(fieldErrors.mobileNumber)} pl-10 font-mono text-mono-md`}
                  />
                </div>
                {fieldErrors.mobileNumber && (
                  <span className="font-label text-label-sm text-light-error">
                    {fieldErrors.mobileNumber}
                  </span>
                )}
              </label>
            )}

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Password</span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-title-md text-light-outline absolute left-3 pointer-events-none"
                  aria-hidden="true"
                >
                  lock
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={isReg ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: undefined }));
                    }
                  }}
                  placeholder={isReg ? 'Minimum 6 characters' : 'Enter your password'}
                  className={`${inputClass(fieldErrors.password)} pl-10 pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 p-1 rounded text-light-on-surface-variant hover:text-light-on-surface"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {fieldErrors.password && (
                <span className="font-label text-label-sm text-light-error">
                  {fieldErrors.password}
                </span>
              )}
            </label>

            {isReg && (
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Confirm password
                </span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined text-title-md text-light-outline absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  >
                    lock_check
                  </span>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (fieldErrors.confirmPassword) {
                        setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                      }
                    }}
                    placeholder="Re-enter your password"
                    className={`${inputClass(fieldErrors.confirmPassword)} pl-10 pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-2.5 p-1 rounded text-light-on-surface-variant hover:text-light-on-surface"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {showConfirmPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <span className="font-label text-label-sm text-light-error">
                    {fieldErrors.confirmPassword}
                  </span>
                )}
              </label>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 mt-1"
            >
              {submitting && (
                <span
                  className="w-4 h-4 rounded-full border-2 border-light-on-primary/40 border-t-light-on-primary animate-spin"
                  aria-hidden="true"
                />
              )}
              <span>
                {submitting
                  ? isReg
                    ? 'Creating account...'
                    : 'Signing in...'
                  : isReg
                    ? `Create ${role === 'labour' ? 'Labour' : 'Employer'} account`
                    : 'Sign in'}
              </span>
            </button>
          </form>

          <div className="pt-gutter-md border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2 text-light-on-surface-variant font-label text-label-sm">
            <span>Platform operator?</span>
            <button
              type="button"
              onClick={() => navigate({ name: 'admin-console' })}
              className="font-label text-label-md text-light-primary hover:underline"
            >
              Open Admin Console →
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
