import React, { useRef, useState } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CalendarCheck,
  Headphones,
  UserCheck,
  X,
} from 'lucide-react';
import AuthBrandingPanel from './AuthBrandingPanel';
import { LotusIcon } from './BloomLogo';
import {
  getLastUserIdentifier,
  getSavedAccounts,
  removeSavedAccount,
  setLastUserIdentifier,
} from '../utils/storage';

export default function LoginPage({
  onLoginSubmit,
  onGoToRegister,
}) {
  const [identifier, setIdentifier] = useState(() => getLastUserIdentifier());
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [notice, setNotice] = useState('');
  const [savedAccounts, setSavedAccounts] = useState(() => getSavedAccounts());
  const passwordInputRef = useRef(null);

  const canLogin = password.trim().length > 0;

  const handleSelectSavedAccount = (acc) => {
    const id = acc.email || acc.mobile || acc.fullName || '';
    setIdentifier(id);
    setPassword('');
    setTimeout(() => {
      passwordInputRef.current?.focus();
    }, 0);
  };

  const handleRemoveSavedAccount = (e, acc) => {
    e.stopPropagation();
    const updated = removeSavedAccount(acc);
    setSavedAccounts(updated);
    const removedId = (acc.email || acc.mobile || acc.fullName || '').toLowerCase();
    if (identifier.trim().toLowerCase() === removedId) {
      setIdentifier('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canLogin) return;
    const userLabel = identifier.trim() || 'patient@bloomlife.org';
    if (rememberMe) {
      setLastUserIdentifier(userLabel);
    }
    onLoginSubmit({ identifier: userLabel, rememberMe });
  };

  const handleSsoLogin = () => {
    const userLabel = identifier.trim() || 'patient@bloomlife.org';
    if (rememberMe) {
      setLastUserIdentifier(userLabel);
    }
    onLoginSubmit({ identifier: userLabel, rememberMe });
  };

  return (
    <div className="min-h-screen bloom-bg-gradient flex flex-col justify-between px-4 py-6 sm:px-8 lg:px-12">
      <div className="max-w-6xl w-full mx-auto my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Branding Column */}
        <div className="lg:col-span-7">
          <AuthBrandingPanel showFourCards={false} />
        </div>

        {/* Right Login Card */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/70 border border-slate-100 p-7 sm:p-9">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-100 shadow-sm flex items-center justify-center">
                <LotusIcon className="w-11 h-11" />
              </div>
            </div>

            <div className="text-center mt-4">
              <h2 className="text-2xl font-bold text-slate-900">Welcome Back!</h2>
              <p className="text-sm text-slate-500 mt-1">
                Sign in to access your{' '}
                <span className="font-semibold text-bloom-teal">Bloom</span>{' '}
                <span className="font-semibold text-bloom-pink">Life</span> account
              </p>
            </div>

            {notice && (
              <div className="mt-4 rounded-xl bg-teal-50 border border-teal-100 px-3.5 py-2.5 text-xs text-bloom-teal font-medium">
                {notice}
              </div>
            )}

            {savedAccounts.length > 0 && (
              <div className="mt-4 rounded-xl bg-teal-50/60 border border-teal-100 p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-bloom-teal mb-2">
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Saved Accounts</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {savedAccounts.slice(0, 3).map((acc) => (
                    <div
                      key={acc.email || acc.fullName}
                      className="inline-flex items-center rounded-lg bg-white border border-teal-200 hover:border-bloom-teal shadow-2xs transition overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectSavedAccount(acc)}
                        className="px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:text-bloom-teal transition"
                      >
                        {acc.fullName || acc.email}
                        {acc.email ? ` (${acc.email})` : ''}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleRemoveSavedAccount(e, acc)}
                        aria-label={`Remove ${acc.fullName || acc.email}`}
                        title="Remove saved account"
                        className="pr-2 pl-1 py-1 text-slate-400 hover:text-rose-500 transition"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Username or Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-bloom-teal absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Enter your email or username"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-bloom-teal/25 focus:border-bloom-teal transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    ref={passwordInputRef}
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-bloom-teal/25 focus:border-bloom-teal transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="flex justify-end mt-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setNotice('Use Login or Login with SSO to proceed to sample OTP verification.')
                    }
                    className="text-xs font-medium text-bloom-pink hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-bloom-teal focus:ring-bloom-teal"
                />
                <span className="text-xs font-medium text-slate-700">Remember me</span>
              </label>

              <button
                type="submit"
                disabled={!canLogin}
                className="w-full bg-bloom-teal hover:bg-bloom-tealDark disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none disabled:cursor-not-allowed text-white font-semibold text-sm py-3 rounded-xl shadow-md shadow-bloom-teal/20 flex items-center justify-center gap-2 transition"
              >
                <span>Login</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200" />
                <span className="mx-3 text-[11px] font-semibold text-slate-400 uppercase">OR</span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              <button
                type="button"
                onClick={handleSsoLogin}
                className="w-full border border-bloom-teal/50 hover:bg-teal-50/70 text-bloom-teal font-semibold text-sm py-2.5 rounded-xl flex items-center justify-center gap-2 transition"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Login with SSO</span>
              </button>
            </form>

            <div className="mt-6 text-center text-xs text-slate-500">
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={onGoToRegister}
                className="font-semibold text-bloom-pink hover:underline"
              >
                Register / Contact Admin
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Trust Footer */}
      <footer className="max-w-6xl w-full mx-auto mt-8 pt-4 border-t border-slate-200/70 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div className="flex flex-wrap items-center justify-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-teal-50 text-bloom-teal flex items-center justify-center">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="font-semibold text-slate-700">Secure &amp; Private</div>
              <div className="text-[11px]">We ensure data security</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-pink-50 text-bloom-pink flex items-center justify-center">
              <CalendarCheck className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="font-semibold text-slate-700">Easy Appointments</div>
              <div className="text-[11px]">Book and manage easily</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-teal-50 text-bloom-teal flex items-center justify-center">
              <Headphones className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="font-semibold text-slate-700">24/7 Support</div>
              <div className="text-[11px]">We are here to help</div>
            </div>
          </div>
        </div>

        <div className="text-[11px] text-center md:text-right">
          © 2026 Bloom Life Hospital. All rights reserved.{' '}
          <span className="mx-1 text-slate-300">|</span>{' '}
          <span className="text-bloom-teal hover:underline cursor-pointer">Privacy Policy</span>{' '}
          <span className="mx-1 text-slate-300">|</span>{' '}
          <span className="text-bloom-teal hover:underline cursor-pointer">Terms &amp; Conditions</span>
        </div>
      </footer>
    </div>
  );
}
