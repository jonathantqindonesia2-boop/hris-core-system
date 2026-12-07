'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Clock,
  Banknote,
  UserPlus,
  Award,
  Layers,
  Network,
  Gauge,
  GraduationCap,
  PlayCircle,
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: 'Executive Dashboard', href: '/', icon: LayoutDashboard },
    { label: 'Core Employee', href: '/employees', icon: Users },
    { label: 'Attendance & Leave', href: '/attendance', icon: Clock },
    { label: 'Payroll Engine', href: '/payroll', icon: Banknote },
    { label: 'Recruitment ATS', href: '/recruitment', icon: UserPlus },
    { label: 'Performance OKR', href: '/performance', icon: Award },
    { label: 'Struktur Org & Jabatan', href: '/organization', icon: Network },
    { label: 'Man Power Ratio', href: '/manpower', icon: Gauge },
    { label: 'Training & Kompetensi', href: '/training', icon: GraduationCap },
    { label: 'E-Learning Center', href: '/elearning', icon: PlayCircle },
  ];

  return (
    <aside className="fixed left-0 top-16 bottom-0 z-20 hidden md:flex w-64 flex-col bg-gradient-to-b from-[#0b3b28] via-[#092f20] to-[#061e15] text-white p-4 shadow-xl print:hidden">
      <div className="mb-3 px-2">
        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300/80">
          Navigasi Sistem SDM
        </p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-white/15 text-white border border-white/15 shadow-sm'
                  : 'text-emerald-100/80 hover:bg-white/10 hover:text-white border border-transparent'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-emerald-300/80'}`} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-3 rounded-xl border border-white/10 bg-black/20 p-3.5 text-xs text-emerald-100/80">
        <div className="flex items-center gap-2 font-semibold text-white mb-1">
          <Layers className="h-4 w-4 text-emerald-400" />
          <span>HRIS &amp; CloveERP Sync</span>
        </div>
        <p className="text-[11px] text-emerald-200/75 leading-relaxed">
          Terintegrasi dengan Matriks Kompetensi, Payroll &amp; Knowledge Hub.
        </p>
      </div>
    </aside>
  );
}
