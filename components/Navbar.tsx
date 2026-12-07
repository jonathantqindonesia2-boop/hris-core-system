import React from 'react';
import { Bell, ShieldCheck, UserCheck } from 'lucide-react';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/90 px-6 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-bold shadow-md shadow-emerald-500/20">
          HR
        </span>
        <div>
          <h1 className="text-base font-bold text-slate-900 leading-tight">
            HRIS <span className="text-emerald-600">Enterprise</span>
          </h1>
          <p className="text-xs text-slate-500">Human Capital &amp; Operations Platform</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 border border-emerald-200">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>UU PDP & GDPR Compliant</span>
        </div>

        <button className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-500"></span>
        </button>

        <div className="flex items-center gap-2.5 border-l border-slate-200 pl-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-white text-xs font-medium">
            AW
          </div>
          <div className="hidden md:block text-left text-xs">
            <p className="font-semibold text-slate-800">Andi Wijaya</p>
            <p className="text-slate-500">Lead Architect / Admin</p>
          </div>
        </div>
      </div>
    </header>
  );
}
