import React, { useEffect, useState } from 'react';
import { useLabourConnect } from '../store/LabourConnectContext';

export function SignInRegisterScreen({ initialMode = 'signin' }: { initialMode?: 'signin' | 'register' }) {
  const { navigate, signInOrRegister } = useLabourConnect();
  const [mode, setMode] = useState<'signin' | 'register'>(initialMode);
  const [role, setRole] = useState<'labourer' | 'employer'>('labourer');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+91 98234 56789');
  const [pin, setPin] = useState('123456');
  const [recoverySent, setRecoverySent] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const isReg = mode === 'register';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    signInOrRegister({
      mode,
      role,
      name: isReg ? name : undefined,
      phone,
    });
  };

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

      <main className="flex-1 flex items-center justify-center px-gutter-md py-gutter-xl">
        <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
          {/* Mode Switcher */}
          <div
            className="grid grid-cols-2 p-1 rounded-lg bg-light-surface-container-low border border-light-outline-variant"
            role="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isReg}
              onClick={() => setMode('signin')}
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
              onClick={() => setMode('register')}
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
              {isReg ? 'Create your account' : 'Sign in to LabourConnect'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              {isReg
                ? 'No email needed—register with your mobile number.'
                : 'Use your registered mobile number to continue.'}
            </p>
          </div>

          {/* Role Selector */}
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">Continue as</span>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => setRole('labourer')}
                className={`p-3 rounded-lg text-left flex flex-col gap-1 transition-colors ${
                  role === 'labourer'
                    ? 'border-2 border-light-primary bg-light-surface-container-low'
                    : 'border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                  engineering
                </span>
                <span className="font-label text-label-lg text-light-on-surface">Labourer</span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Find local work
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRole('employer')}
                className={`p-3 rounded-lg text-left flex flex-col gap-1 transition-colors ${
                  role === 'employer'
                    ? 'border-2 border-light-secondary bg-light-surface-container-low'
                    : 'border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-light-secondary" aria-hidden="true">
                  agriculture
                </span>
                <span className="font-label text-label-lg text-light-on-surface">Employer</span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Post jobs &amp; hire
                </span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            {isReg && (
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">Full name</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={role === 'labourer' ? 'e.g. Ramesh Kulkarni' : 'e.g. Deshmukh Farms'}
                  className="w-full px-gutter-md py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>
            )}

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Mobile number</span>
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
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  inputMode="numeric"
                  className="w-full pl-10 pr-gutter-md py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-mono text-mono-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface">
                  Password or 6-digit PIN
                </span>
                <button
                  type="button"
                  onClick={() => setRecoverySent(true)}
                  className="font-label text-label-sm text-light-primary hover:underline"
                >
                  Forgot PIN?
                </button>
              </div>
              <input
                type="password"
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full px-gutter-md py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            {recoverySent && (
              <div className="p-2.5 rounded-lg bg-light-secondary-container text-light-on-secondary-container font-body text-body-md">
                Recovery SMS sent to {phone || 'your registered mobile number'}.
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
            >
              {isReg ? 'Create' : 'Sign in as'} {role === 'labourer' ? 'Labourer' : 'Employer'} account
            </button>
          </form>

          <div className="pt-gutter-md border-t border-light-outline-variant flex items-center justify-between text-light-on-surface-variant font-label text-label-sm">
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
