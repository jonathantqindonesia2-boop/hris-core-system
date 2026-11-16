'use client';

import React, { useState } from 'react';
import { initialEmployees } from '../../lib/store';
import { Award, TrendingUp, CheckCircle, AlertTriangle, User } from 'lucide-react';

export default function PerformancePage() {
  const [selectedEmpId, setSelectedEmpId] = useState(initialEmployees[0].id);
  const [kpiScore, setKpiScore] = useState(88);
  const [competencyScore, setCompetencyScore] = useState(85);
  const [peerScore, setPeerScore] = useState(90);

  const selectedEmp = initialEmployees.find((e) => e.id === selectedEmpId) || initialEmployees[0];

  // Calculate Weighted Score
  const finalScore = Number((kpiScore * 0.6 + competencyScore * 0.3 + peerScore * 0.1).toFixed(1));

  let grade = 'Meets Expectations';
  let badgeColor = 'bg-blue-50 text-blue-700 border-blue-200';
  let recommendation = 'Pertahankan kinerja konsisten dan ikuti kursus peningkatan kompetensi.';

  if (finalScore >= 90) {
    grade = 'Outstanding (Sangat Istimewa)';
    badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-200';
    recommendation = 'Kandidat prioritas promosi jabatan kepemimpinan dan bonus insentif tahunan.';
  } else if (finalScore >= 80) {
    grade = 'Exceeds Expectations (Melebihi Target)';
    badgeColor = 'bg-teal-50 text-teal-700 border-teal-200';
    recommendation = 'Pemberian apresiasi tahunan dan penugasan proyek strategis korporasi.';
  } else if (finalScore < 70 && finalScore >= 60) {
    grade = 'Needs Improvement (Perlu Bimbingan)';
    badgeColor = 'bg-amber-50 text-amber-700 border-amber-200';
    recommendation = 'Wajib mengikuti program perbaikan kinerja (PIP 90 Hari) dengan evaluasi bulanan.';
  } else if (finalScore < 60) {
    grade = 'Unsatisfactory (Di Bawah Standar)';
    badgeColor = 'bg-red-50 text-red-700 border-red-200';
    recommendation = 'Evaluasi kelanjutan kontrak kerja bersama pimpinan divisi dan HR.';
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Modul 05: Performance Appraisal & KPI Tracker
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Kalkulasi evaluasi kinerja tertimbang: KPI Kerja (60%), Kompetensi (30%), dan Ulasan Rekan 360° (10%).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Appraisal Simulator */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
            <Award className="h-4 w-4 text-emerald-600" />
            <span>Kalkulator Penilaian Kinerja Karyawan</span>
          </div>

          <div className="space-y-3.5 text-xs">
            <div>
              <label className="block text-slate-600 font-medium mb-1">Pilih Karyawan:</label>
              <select
                value={selectedEmpId}
                onChange={(e) => setSelectedEmpId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 p-2 focus:border-emerald-500 focus:outline-none"
              >
                {initialEmployees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.fullName} ({e.department})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="font-medium text-slate-700">1. Skor Capaian KPI Kerja (Bobot 60%):</span>
                <span className="font-mono font-bold text-emerald-700">{kpiScore} / 100</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={kpiScore}
                onChange={(e) => setKpiScore(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="font-medium text-slate-700">2. Skor Kompetensi & Perilaku (Bobot 30%):</span>
                <span className="font-mono font-bold text-emerald-700">{competencyScore} / 100</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={competencyScore}
                onChange={(e) => setCompetencyScore(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="font-medium text-slate-700">3. Ulasan Rekan Kerja 360° (Bobot 10%):</span>
                <span className="font-mono font-bold text-emerald-700">{peerScore} / 100</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={peerScore}
                onChange={(e) => setPeerScore(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Result Card */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Hasil Evaluasi Kinerja (Scorecard)</h3>
                <p className="text-xs text-slate-500">Evaluasi Periode Semester II - 2026</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold border ${badgeColor}`}>
                {grade}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div>
                <p className="text-slate-500">Karyawan Dinilai:</p>
                <p className="font-bold text-slate-900 text-sm">{selectedEmp.fullName}</p>
                <p className="text-[11px] text-slate-400">{selectedEmp.position}</p>
              </div>
              <div>
                <p className="text-slate-500">Skor Akhir Tertimbang:</p>
                <p className="font-mono font-bold text-3xl text-slate-900 mt-0.5">
                  {finalScore} <span className="text-xs text-slate-400 font-normal">/ 100</span>
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-slate-800">Rekomendasi Tindakan Manajemen (Action Plan):</p>
              <div className="rounded-lg bg-emerald-50/60 border border-emerald-100 p-3 text-slate-700 leading-relaxed">
                {recommendation}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={() => alert(`Skor performa untuk ${selectedEmp.fullName} (${finalScore}) berhasil disimpan dan disahkan ke database HRIS!`)}
              className="rounded-lg bg-slate-900 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 transition"
            >
              Simpan & Sahkan Nilai Performa
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
