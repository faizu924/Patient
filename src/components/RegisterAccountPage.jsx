import React, { useState } from 'react';
import {
  User,
  Phone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  Users,
  ShieldCheck,
  HeartPulse,
  CheckCircle2,
} from 'lucide-react';
import BloomLogo from './BloomLogo';
import { saveAccount, setLastUserIdentifier } from '../utils/storage';

export default function RegisterAccountPage({ onRegisterSubmit, onGoToLogin }) {
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const accountData = {
      fullName: fullName.trim() || 'New Patient',
      mobile: mobile.trim() || '+91 98765 43210',
      email: email.trim() || 'patient@bloomlife.org',
      password,
    };
    saveAccount(accountData);
    setLastUserIdentifier(accountData.email);
    onRegisterSubmit(accountData);
  };

  const features = [
    {
      icon: Users,
      color: 'bg-teal-100/80 text-bloom-teal',
      title: 'Patient First',
      desc: 'Personalized care for every patient.',
    },
    {
      icon: ShieldCheck,
      color: 'bg-pink-100/80 text-bloom-pink',
      title: 'Safe & Secure',
      desc: 'Your health information is always protected.',
    },
    {
      icon: HeartPulse,
      color: 'bg-teal-100/80 text-bloom-teal',
      title: 'Better Health',
      desc: 'Advanced medical technology for better outcomes.',
    },
  ];

  return (
    <div className="min-h-screen bloom-bg-gradient flex items-center justify-center px-4 py-8 sm:px-8">
      <div className="max-w-5xl w-full bg-white rounded-3xl shadow-xl shadow-slate-200/70 border border-slate-100 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Mint Illustration Column */}
        <div className="lg:col-span-5 bg-gradient-to-b from-[#EFF8F7] to-[#E6F3F2] p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <BloomLogo size="sm" />

            <div className="mt-8 text-center">
              <h2 className="text-2xl font-bold text-slate-900">Welcome!</h2>
              <p className="text-sm text-slate-600 mt-1.5 max-w-xs mx-auto">
                Create your account to get started with BloomLife Hospital
              </p>
            </div>

            {/* Clipboard + Shield Illustration */}
            <div className="my-8 flex justify-center">
              <div className="relative w-52 h-52 flex items-center justify-center">
                <div className="absolute inset-4 rounded-full bg-teal-200/30" />
                <div className="relative w-36 h-44 bg-white rounded-2xl shadow-md border-4 border-bloom-teal/80 p-4 flex flex-col justify-between">
                  <div className="w-14 h-4 bg-bloom-teal rounded-full mx-auto -mt-6 shadow-sm" />
                  <div className="flex items-center gap-2 mt-2">
                    <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-bloom-teal">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="space-y-1.5 flex-1">
                      <div className="h-2 bg-slate-200 rounded-full w-full" />
                      <div className="h-2 bg-slate-100 rounded-full w-3/4" />
                    </div>
                  </div>
                  <div className="space-y-2.5 my-2">
                    {[1, 2, 3].map((row) => (
                      <div key={row} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <div className="h-2 bg-slate-200 rounded-full flex-1" />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="absolute -bottom-1 right-3 w-16 h-20 rounded-2xl bg-gradient-to-br from-teal-500 to-bloom-tealDark shadow-lg flex items-center justify-center text-white border-2 border-white">
                  <span className="text-3xl font-bold leading-none">+</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {features.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${item.color}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{item.title}</h4>
                    <p className="text-[11px] text-slate-600 leading-snug">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Registration Form Column */}
        <div className="lg:col-span-7 p-7 sm:p-10">
          <h1 className="text-2xl font-bold text-slate-900">Register</h1>
          <p className="text-sm text-slate-500 mt-1">
            Fill in the details below to create your account
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-bloom-teal/25 focus:border-bloom-teal"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Mobile Number <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="Enter your mobile number"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-bloom-teal/25 focus:border-bloom-teal"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-bloom-teal/25 focus:border-bloom-teal"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-bloom-teal/25 focus:border-bloom-teal"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 mt-1.5 leading-snug">
                Password must be at least 8 characters long and include uppercase, lowercase,
                number and special character.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Confirm Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-bloom-teal/25 focus:border-bloom-teal"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 w-full bg-bloom-teal hover:bg-bloom-tealDark text-white font-semibold text-sm py-3 rounded-xl shadow-md shadow-bloom-teal/20 flex items-center justify-center gap-2 transition"
            >
              <UserPlus className="w-4 h-4" />
              <span>Register</span>
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-200" />
              <span className="mx-3 text-[11px] font-semibold text-slate-400 uppercase">OR</span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            <div className="text-center text-xs text-slate-600">
              Already have an account?{' '}
              <button
                type="button"
                onClick={onGoToLogin}
                className="font-semibold text-bloom-teal hover:underline"
              >
                Login
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
