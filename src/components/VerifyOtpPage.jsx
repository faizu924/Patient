import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  LogIn,
  RefreshCw,
  HelpCircle,
  ChevronRight,
} from 'lucide-react';
import AuthBrandingPanel from './AuthBrandingPanel';
import { LotusIcon } from './BloomLogo';

export default function VerifyOtpPage({ userLabel, onBack, onVerified }) {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [errorMsg, setErrorMsg] = useState('');
  const [resentMsg, setResentMsg] = useState('');
  const inputRefs = useRef([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handleChange = (index, value) => {
    const clean = value.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      setErrorMsg('');
      return;
    }

    // Handle multi-digit paste or typing
    const chars = clean.slice(0, 6 - index).split('');
    const next = [...digits];
    chars.forEach((ch, offset) => {
      next[index + offset] = ch;
    });
    setDigits(next);
    setErrorMsg('');

    const nextIndex = Math.min(index + chars.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    pasted.split('').forEach((ch, idx) => {
      next[idx] = ch;
    });
    setDigits(next);
    setErrorMsg('');
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerify = (e) => {
    e.preventDefault();
    const otpCode = digits.join('');
    if (otpCode.length === 0) {
      setErrorMsg('Please enter any sample OTP number (e.g., 123456) to open the desk.');
      return;
    }
    // Any entered OTP number opens the Patient Registration Desk
    onVerified(otpCode);
  };

  const handleFillSampleOtp = () => {
    setDigits(['1', '2', '3', '4', '5', '6']);
    setErrorMsg('');
    inputRefs.current[5]?.focus();
  };

  const handleResend = () => {
    setSecondsLeft(45);
    setResentMsg('A new sample OTP has been sent. Enter any number to continue.');
  };

  const formattedTime = `00:${String(secondsLeft).padStart(2, '0')}`;

  return (
    <div className="min-h-screen bloom-bg-gradient flex items-center px-4 py-6 sm:px-8 lg:px-12">
      <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Branding Column */}
        <div className="lg:col-span-7">
          <AuthBrandingPanel showFourCards />
        </div>

        {/* Right Verify OTP Card */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/70 border border-slate-100 p-7 sm:p-9 relative">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to login"
              className="w-9 h-9 rounded-full bg-teal-50 hover:bg-teal-100 text-bloom-teal flex items-center justify-center transition"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex justify-center -mt-3">
              <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-100 shadow-sm flex items-center justify-center">
                <LotusIcon className="w-11 h-11" />
              </div>
            </div>

            <div className="text-center mt-4">
              <h2 className="text-2xl font-bold text-slate-900">Verify OTP</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
                We have sent a 6-digit OTP to your registered phone number
                {userLabel ? (
                  <span className="block font-medium text-slate-700 mt-0.5">{userLabel}</span>
                ) : null}
              </p>
            </div>

            {/* Sample OTP helper */}
            <div className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-teal-50/70 border border-teal-100 px-3 py-2 text-[11px] text-bloom-teal">
              <span>Sample mode: enter any OTP number to open the desk.</span>
              <button
                type="button"
                onClick={handleFillSampleOtp}
                className="font-semibold underline shrink-0 hover:text-bloom-tealDark"
              >
                Fill 123456
              </button>
            </div>

            <form onSubmit={handleVerify} className="mt-5">
              <div
                className="grid grid-cols-6 gap-2 sm:gap-2.5"
                onPaste={handlePaste}
              >
                {digits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    aria-label={`OTP digit ${index + 1}`}
                    className={`h-12 sm:h-13 text-center text-lg font-bold rounded-xl border transition focus:outline-none focus:ring-2 focus:ring-bloom-teal/25 ${
                      digit
                        ? 'border-bloom-teal bg-teal-50/30 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-900 focus:border-bloom-teal'
                    }`}
                  />
                ))}
              </div>

              {errorMsg && (
                <p className="mt-2.5 text-xs text-rose-600 font-medium text-center">
                  {errorMsg}
                </p>
              )}

              {resentMsg && (
                <p className="mt-2.5 text-xs text-bloom-teal font-medium text-center">
                  {resentMsg}
                </p>
              )}

              {/* Security Notice */}
              <div className="mt-5 rounded-xl bg-slate-50 border border-slate-100 px-4 py-3 flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-slate-700 shrink-0" />
                <p className="text-xs text-slate-600 leading-snug">
                  For your security, please do not share this OTP with anyone.
                </p>
              </div>

              <button
                type="submit"
                className="mt-5 w-full bg-bloom-teal hover:bg-bloom-tealDark text-white font-semibold text-sm py-3 rounded-xl shadow-md shadow-bloom-teal/20 flex items-center justify-center gap-2 transition"
              >
                <span>Verify &amp; Login</span>
                <LogIn className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-5 text-center">
              <div className="relative flex items-center justify-center mb-2.5">
                <div className="w-full border-t border-slate-100" />
                <span className="px-3 bg-white text-xs text-slate-500 whitespace-nowrap">
                  Didn&apos;t receive OTP?
                </span>
                <div className="w-full border-t border-slate-100" />
              </div>

              <button
                type="button"
                onClick={handleResend}
                disabled={secondsLeft > 0}
                className={`inline-flex items-center gap-1.5 text-xs font-semibold transition ${
                  secondsLeft > 0
                    ? 'text-bloom-teal cursor-default'
                    : 'text-bloom-teal hover:text-bloom-tealDark underline cursor-pointer'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>
                  {secondsLeft > 0 ? `Resend OTP in ${formattedTime}` : 'Resend OTP Now'}
                </span>
              </button>
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 border border-slate-100 px-4 py-2.5 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-slate-700 font-medium">
                <HelpCircle className="w-4 h-4 text-slate-500" />
                <span>Facing login issues?</span>
              </div>
              <button
                type="button"
                onClick={handleFillSampleOtp}
                className="inline-flex items-center gap-1 font-semibold text-bloom-teal hover:underline"
              >
                <span>Contact Admin</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
