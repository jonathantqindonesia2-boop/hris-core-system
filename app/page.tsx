import React from 'react';
import Link from 'next/link';
import {
  Users,
  Clock,
  Banknote,
  UserCheck,
  TrendingUp,
  MapPin,
  FileCheck2,
  ArrowRight,
  Shield,
  Layers
} from 'lucide-react';
import { initialEmployees, initialAttendances, initialLeaveRequests } from '../lib/store';

export default function DashboardPage() {
  const totalEmployees = initialEmployees.length;
  const presentToday = initialAttendances.filter((a) => a.status === 'Present' || a.status === 'Late').length;
  const pendingLeaves = initialLeaveRequests.filter((l) => l.status === 'Pending').length;
  const estimatedPayroll = initialEmployees.reduce((acc, emp) => acc + emp.baseSalary, 0);

  const stats = [
    {
      title: 'Total Karyawan Aktif',
      value: `${totalEmployees} Orang`,
      sub: '5 Departemen Utama',
      icon: Users,
      color: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    {
      title: 'Tingkat Presensi Hari Ini',
      value: `${Math.round((presentToday / totalEmployees) * 100)}%`,
      sub: `${presentToday} dari ${totalEmployees} hadir (GPS Geofence)`,
      icon: Clock,
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      title: 'Pengajuan Cuti Pending',
      value: `${pendingLeaves} Berkas`,
      sub: 'Menunggu persetujuan manajer',
      icon: FileCheck2,
      color: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    {
      title: 'Estimasi Penggajian Bulanan',
      value: `Rp ${(estimatedPayroll / 1000000).toFixed(1)} Jt`,
      sub: 'Pra-kalkulasi PPh 21 TER & BPJS',
      icon: Banknote,
      color: 'bg-purple-50 text-purple-700 border-purple-200',
    },
  ];

  const quickLinks = [
    {
      title: 'Modul 01: Core Employee',
      desc: 'Master data karyawan, mutasi jabatan, dan proteksi PII terenkripsi AES-256.',
      href: '/employees',
      badge: 'Production Ready',
    },
    {
      title: 'Modul 02: Attendance & Leave',
      desc: 'Presensi presisi geolokasi (Haversine 100m) dan siklus persetujuan cuti.',
      href: '/attendance',
      badge: 'Haversine Engine',
    },
    {
      title: 'Modul 03: Payroll Engine',
      desc: 'Kalkulasi otomatis gaji bruto, PPh 21 TER, BPJS Kesehatan & Ketenagakerjaan.',
      href: '/payroll',
      badge: 'Simulasi Pajak',
    },
    {
      title: 'Modul 04: Recruitment ATS',
      desc: 'Pipeline rekrutmen kanban dan transisi otomatis kandidat menjadi karyawan.',
      href: '/recruitment',
      badge: 'Automated Onboarding',
    },
    {
      title: 'Modul 05: Performance OKR',
      desc: 'Evaluasi kinerja tertimbang (KPI 60%, Kompetensi 30%, Peer 360 10%).',
      href: '/performance',
      badge: '360 Appraisal',
    },
    {
      title: 'Modul 06: Struktur Organisasi & Jabatan',
      desc: 'Bagan hierarki perusahaan dan manajemen jabatan terhubung database karyawan.',
      href: '/organization',
      badge: 'Org Chart',
    },
    {
      title: 'Modul 07: Evaluasi Man Power Ratio',
      desc: 'Kalkulasi beban kerja (Jobdesk & Waktu) dibagi waktu tersedia per bulan.',
      href: '/manpower',
      badge: 'FTE Ratio',
    },
    {
      title: 'Modul 08: Pelatihan & Matriks Kompetensi',
      desc: 'Manajemen pelatihan terhubung langsung dengan Skill Matrix CloveERP.',
      href: '/training',
      badge: 'CloveERP Sync',
    },
    {
      title: 'Modul 09: E-Learning Center',
      desc: 'Upload materi PDF/Word/Video, ujian online tergenerate, dan penerbitan sertifikat.',
      href: '/elearning',
      badge: 'LMS & Sertifikat',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Welcome */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 p-8 text-white shadow-lg">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 border border-emerald-500/30 mb-4">
            <Shield className="h-3.5 w-3.5" />
            <span>Enterprise HRIS Core System • Vercel Ready</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
            Selamat Datang di Portal Manajemen SDM Terpadu
          </h2>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">
            Sistem informasi SDM modular berbasis spesifikasi arsitektur Obsidian. Menghubungkan manajemen karyawan, absensi geolokasi, simulasi penggajian PPh 21 TER, dan analitik kinerja.
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {s.title}
                </span>
                <div className={`rounded-lg p-2 border ${s.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3">
                <p className="text-2xl font-bold text-slate-900">{s.value}</p>
                <p className="text-xs text-slate-500 mt-1">{s.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Navigation Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-900">Modul Rekayasa HRIS Aktif</h3>
          <span className="text-xs text-slate-500">5 Modul Siap Digunakan</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {quickLinks.map((q) => (
            <Link
              key={q.title}
              href={q.href}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-emerald-500 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                    {q.badge}
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-600" />
                </div>
                <h4 className="text-base font-semibold text-slate-900 group-hover:text-emerald-700">
                  {q.title}
                </h4>
                <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                  {q.desc}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                <span>Akses Fitur Modul</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
