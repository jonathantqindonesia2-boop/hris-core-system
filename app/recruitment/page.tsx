'use client';

import React, { useState } from 'react';
import { initialCandidates } from '../../lib/store';
import { Candidate } from '../../lib/types';
import { UserPlus, CheckCircle2, ArrowRight, UserCheck, Briefcase, Mail } from 'lucide-react';
import PeriodFilterBar, {
  DEFAULT_PERIOD_FILTER,
  PeriodFilterState,
  downloadCsv,
  matchesPeriodFilter,
} from '../../components/PeriodFilterBar';

export default function RecruitmentPage() {
  const [candidates, setCandidates] = useState<Candidate[]>(initialCandidates);
  const [onboardSuccess, setOnboardSuccess] = useState<string | null>(null);
  const [periodFilter, setPeriodFilter] = useState<PeriodFilterState>(DEFAULT_PERIOD_FILTER);

  const stages: Candidate['stage'][] = ['Applied', 'Screening', 'Interview', 'Offering', 'Hired'];

  const handlePromoteStage = (candidateId: string) => {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id !== candidateId) return c;
        const currentIndex = stages.indexOf(c.stage);
        if (currentIndex < stages.length - 1) {
          return { ...c, stage: stages[currentIndex + 1] };
        }
        return c;
      })
    );
  };

  const handleOnboardCandidate = (candidate: Candidate) => {
    setOnboardSuccess(
      `Sukses! ${candidate.fullName} resmi di-onboard menjadi karyawan dengan NIK baru. Akun email & checklist orientasi otomatis dikirim.`
    );
  };

  const filteredCandidates = candidates.filter((c) => matchesPeriodFilter(c.appliedDate, periodFilter));

  const handleExportCandidatesCsv = () => {
    downloadCsv(
      `kandidat-rekrutmen-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Nama', 'Posisi Dilamar', 'Departemen', 'Tahap', 'Ekspektasi Gaji', 'Tanggal Melamar'],
      filteredCandidates.map((c) => [
        c.fullName,
        c.positionApplied,
        c.department,
        c.stage,
        c.expectedSalary,
        c.appliedDate,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <PeriodFilterBar
        value={periodFilter}
        onChange={setPeriodFilter}
        totalCount={candidates.length}
        filteredCount={filteredCandidates.length}
        label="Periode Tanggal Melamar"
        onExportCsv={handleExportCandidatesCsv}
        exportLabel="Tarik Data Kandidat (CSV)"
      />
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">Recruitment &amp; Onboarding ATS</h2>
        <p className="text-xs text-slate-500 mt-1">
          Pipeline pelacakan pelamar (Applicant Tracking System) dan transisi otomatis kandidat menjadi karyawan.
        </p>
      </div>

      {onboardSuccess && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
            <span>{onboardSuccess}</span>
          </div>
          <button
            onClick={() => setOnboardSuccess(null)}
            className="text-emerald-700 hover:text-emerald-900 font-bold ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* Kanban Board of Stages */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {stages.map((stage) => {
          const stageCandidates = filteredCandidates.filter((c) => c.stage === stage);
          return (
            <div
              key={stage}
              className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="font-bold text-xs text-slate-800">{stage}</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                  {stageCandidates.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {stageCandidates.map((cand) => (
                  <div
                    key={cand.id}
                    className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs space-y-2 hover:border-emerald-300 transition"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{cand.fullName}</p>
                      <p className="text-[11px] text-slate-500">{cand.positionApplied}</p>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-200/60">
                      <span>Ekspektasi:</span>
                      <span className="font-mono font-medium text-slate-700">
                        Rp {(cand.expectedSalary / 1000000).toFixed(0)} Jt
                      </span>
                    </div>

                    {stage !== 'Hired' ? (
                      <button
                        onClick={() => handlePromoteStage(cand.id)}
                        className="w-full flex items-center justify-center gap-1 rounded bg-white border border-slate-200 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 transition shadow-2xs"
                      >
                        <span>Loloskan Tahap</span>
                        <ArrowRight className="h-3 w-3 text-slate-400" />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleOnboardCandidate(cand)}
                        className="w-full flex items-center justify-center gap-1 rounded bg-emerald-600 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 transition shadow-2xs"
                      >
                        <UserCheck className="h-3 w-3" />
                        <span>Onboard Karyawan</span>
                      </button>
                    )}
                  </div>
                ))}

                {stageCandidates.length === 0 && (
                  <p className="text-[11px] text-slate-400 italic text-center py-4">
                    Kosong
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
