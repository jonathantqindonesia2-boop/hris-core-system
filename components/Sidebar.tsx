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
  FileText,
  Network,
  Gauge,
  GraduationCap,
  PlayCircle,
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: 'Executive Dashboard', href: '/', icon: LayoutDashboard },
    { label: 'Modul 01: Employees', href: '/employees', icon: Users },
    { label: 'Modul 02: Attendance & Leave', href: '/attendance', icon: Clock },
    { label: 'Modul 03: Payroll Engine', href: '/payroll', icon: Banknote },
    { label: 'Modul 04: Recruitment ATS', href: '/recruitment', icon: UserPlus },
    { label: 'Modul 05: Performance OKR', href: '/performance', icon: Award },
    { label: 'Modul 06: Org & Jabatan', href: '/organization', icon: Network },
    { label: 'Modul 07: Man Power Ratio', href: '/manpower', icon: Gauge },
    { label: 'Modul 08: Training & Skill', href: '/training', icon: GraduationCap },
    { label: 'Modul 09: E-Learning Center', href: '/elearning', icon: PlayCircle },
  ];

  return (
    <aside className="fixed left-0 top-16 bottom-0 z-20 hidden md:flex w-64 flex-col border-r border-slate-200 bg-white p-4">
      <div className="mb-4 px-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Core Navigation
        </p>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-emerald-50 text-emerald-700 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs text-slate-600">
        <div className="flex items-center gap-2 font-semibold text-slate-800 mb-1">
          <Layers className="h-4 w-4 text-emerald-600" />
          <span>Obsidian Knowledge Hub</span>
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          Kode & arsitektur modul tersinkronisasi dengan vault Obsidian.
        </p>
      </div>
    </aside>
  );
}
