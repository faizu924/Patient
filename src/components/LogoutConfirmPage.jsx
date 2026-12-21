import React from 'react';
import { LogOut, Plus } from 'lucide-react';
import BloomLogo from './BloomLogo';

export default function LogoutConfirmPage({ onCancel, onConfirmLogout }) {
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#F9FBFF] via-white to-[#FFF7FA] flex flex-col justify-between p-6 sm:p-10">
      {/* Decorative soft blobs matching sample */}
      <div className="pointer-events-none fixed -top-24 -right-20 w-72 h-72 rounded-full bg-pink-100/60 blur-2xl" />
      <div className="pointer-events-none fixed top-1/3 -left-24 w-64 h-64 rounded-full bg-blue-100/50 blur-2xl" />
      <div className="pointer-events-none fixed bottom-0 right-0 opacity-[0.14] hidden md:block">
        <img
          src="/hospital-lobby.jpg"
          alt=""
          aria-hidden="true"
          className="w-[460px] h-72 object-cover rounded-tl-3xl"
        />
      </div>

      {/* Subtle plus accents */}
      <Plus className="pointer-events-none fixed top-24 right-1/4 w-4 h-4 text-pink-300" />
      <Plus className="pointer-events-none fixed bottom-1/3 left-28 w-4 h-4 text-pink-300" />
      <Plus className="pointer-events-none fixed top-40 left-44 w-3.5 h-3.5 text-blue-200" />

      {/* Top-left Logo */}
      <header className="relative z-10">
        <BloomLogo size="sm" />
        <p className="text-[10px] text-slate-400 font-medium pl-11 -mt-0.5">
          Better Care, Brighter Life
        </p>
      </header>

      {/* Centered Logout Confirmation Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center my-8">
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 max-w-md w-full px-8 py-10 sm:px-10 text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-rose-50 border border-rose-100/80 flex items-center justify-center text-[#F03E5E] shadow-2xs">
            <LogOut className="w-7 h-7" />
          </div>

          <h1 className="mt-5 text-2xl font-extrabold text-slate-900">
            Logout
          </h1>

          <p className="mt-2.5 text-xs sm:text-sm text-slate-500 leading-relaxed">
            Are you sure you want to logout from your account?
            <br />
            You will need to login again to access your account.
          </p>

          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="py-2.5 px-5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirmLogout}
              className="py-2.5 px-5 rounded-xl bg-[#EE8A99] hover:bg-[#E27687] text-white text-xs font-semibold shadow-sm shadow-rose-200/40 inline-flex items-center justify-center gap-2 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Yes, Logout</span>
            </button>
          </div>
        </div>
      </main>

      <div className="h-6" />
    </div>
  );
}
