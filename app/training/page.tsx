'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  GraduationCap,
  Link2,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useHrisOrgData } from '../../lib/hris-storage';
import { EmployeeCompetency, TrainingProgram } from '../../lib/types';
import PeriodFilterBar, {
  DEFAULT_PERIOD_FILTER,
  PeriodFilterState,
  downloadCsv,
  matchesPeriodFilter,
} from '../../components/PeriodFilterBar';

export default function TrainingAndCompetencyPage() {
  const { employees, departments, competencies, setCompetencies, trainings, setTrainings } =
    useHrisOrgData();

  const [activeTab, setActiveTab] = useState<'training' | 'matrix'>('training');
  const [periodFilter, setPeriodFilter] = useState<PeriodFilterState>(DEFAULT_PERIOD_FILTER);

  // Modal Tambah/Edit Pelatihan
  const [isTrainingModalOpen, setIsTrainingModalOpen] = useState(false);
  const [editingTraining, setEditingTraining] = useState<TrainingProgram | null>(null);
  const [trnTitle, setTrnTitle] = useState('');
  const [trnTargetSkill, setTrnTargetSkill] = useState('');
  const [trnTrainer, setTrnTrainer] = useState('');
  const [trnDept, setTrnDept] = useState('Operations & Supply Chain');
  const [trnDate, setTrnDate] = useState('');
  const [trnHours, setTrnHours] = useState(4);
  const [trnStatus, setTrnStatus] = useState<TrainingProgram['status']>('Scheduled');
  const [trnParticipants, setTrnParticipants] = useState<string[]>([]);
  const [trnEffectiveness, setTrnEffectiveness] = useState(0);

  // Modal Edit Level Kompetensi
  const [editingComp, setEditingComp] = useState<EmployeeCompetency | null>(null);

  const allSkillNames = Array.from(
    new Set(competencies.flatMap((c) => c.skills.map((s) => s.skillName)))
  );

  const openAddTrainingModal = (presetSkill = '', presetParticipantIds: string[] = []) => {
    setEditingTraining(null);
    setTrnTitle(presetSkill ? `Pelatihan Peningkatan: ${presetSkill}` : '');
    setTrnTargetSkill(presetSkill || allSkillNames[0] || '');
    setTrnTrainer('Instruktur Internal / Lead Auditor');
    setTrnDept(departments[0]?.name || 'Human Capital & Organization');
    setTrnDate(new Date().toISOString().slice(0, 10));
    setTrnHours(6);
    setTrnStatus('Scheduled');
    setTrnParticipants(presetParticipantIds);
    setTrnEffectiveness(0);
    setIsTrainingModalOpen(true);
  };

  const openEditTrainingModal = (t: TrainingProgram) => {
    setEditingTraining(t);
    setTrnTitle(t.title);
    setTrnTargetSkill(t.targetSkillName);
    setTrnTrainer(t.trainer);
    setTrnDept(t.targetDepartment);
    setTrnDate(t.scheduleDate);
    setTrnHours(t.durationHours);
    setTrnStatus(t.status);
    setTrnParticipants(t.participantIds);
    setTrnEffectiveness(t.effectivenessScore);
    setIsTrainingModalOpen(true);
  };

  const handleSaveTraining = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trnTitle.trim()) return;

    if (editingTraining) {
      const updated: TrainingProgram = {
        ...editingTraining,
        title: trnTitle.trim(),
        targetSkillName: trnTargetSkill.trim(),
        trainer: trnTrainer.trim(),
        targetDepartment: trnDept,
        scheduleDate: trnDate,
        durationHours: Math.max(1, trnHours),
        status: trnStatus,
        participantIds: trnParticipants,
        effectivenessScore: trnEffectiveness,
      };
      setTrainings((prev) => prev.map((t) => (t.id === editingTraining.id ? updated : t)));
    } else {
      const newTrn: TrainingProgram = {
        id: `TRN-${Date.now().toString().slice(-5)}`,
        title: trnTitle.trim(),
        targetSkillName: trnTargetSkill.trim(),
        trainer: trnTrainer.trim(),
        targetDepartment: trnDept,
        scheduleDate: trnDate,
        durationHours: Math.max(1, trnHours),
        status: trnStatus,
        participantIds: trnParticipants,
        effectivenessScore: trnEffectiveness,
      };
      setTrainings((prev) => [newTrn, ...prev]);
    }
    setIsTrainingModalOpen(false);
    setEditingTraining(null);
  };

  const handleDeleteTraining = (id: string) => {
    setTrainings((prev) => prev.filter((t) => t.id !== id));
  };

  // Selesaikan pelatihan & otomatis tingkatkan skill peserta di Matriks Kompetensi CloveERP
  const handleCompleteAndUpgradeSkill = (trn: TrainingProgram) => {
    setTrainings((prev) =>
      prev.map((t) =>
        t.id === trn.id
          ? { ...t, status: 'Completed', effectivenessScore: t.effectivenessScore || 95 }
          : t
      )
    );

    setCompetencies((prev) =>
      prev.map((comp) => {
        if (!trn.participantIds.includes(comp.employeeId)) return comp;
        const updatedSkills = comp.skills.map((sk) => {
          if (sk.skillName !== trn.targetSkillName) return sk;
          const nextActual = Math.min(4, Math.max(sk.actualLevel, sk.requiredLevel));
          return {
            ...sk,
            actualLevel: nextActual,
            gap: Math.max(0, sk.requiredLevel - nextActual),
          };
        });
        const totalReq = updatedSkills.reduce((s, sk) => s + sk.requiredLevel, 0);
        const totalAct = updatedSkills.reduce((s, sk) => s + Math.min(sk.actualLevel, sk.requiredLevel), 0);
        const pct = totalReq > 0 ? Math.round((totalAct / totalReq) * 100) : comp.overallCompetencyPct;
        return {
          ...comp,
          skills: updatedSkills,
          overallCompetencyPct: pct,
        };
      })
    );
  };

  const handleToggleParticipant = (empId: string) => {
    setTrnParticipants((prev) =>
      prev.includes(empId) ? prev.filter((id) => id !== empId) : [...prev, empId]
    );
  };

  const handleUpdateSkillLevel = (empId: string, skillIndex: number, newActual: number) => {
    setCompetencies((prev) =>
      prev.map((comp) => {
        if (comp.employeeId !== empId) return comp;
        const updatedSkills = comp.skills.map((sk, i) =>
          i === skillIndex
            ? {
                ...sk,
                actualLevel: newActual,
                gap: Math.max(0, sk.requiredLevel - newActual),
              }
            : sk
        );
        const totalReq = updatedSkills.reduce((s, sk) => s + sk.requiredLevel, 0);
        const totalAct = updatedSkills.reduce((s, sk) => s + Math.min(sk.actualLevel, sk.requiredLevel), 0);
        const pct = totalReq > 0 ? Math.round((totalAct / totalReq) * 100) : comp.overallCompetencyPct;
        const nextComp = {
          ...comp,
          skills: updatedSkills,
          overallCompetencyPct: pct,
        };
        if (editingComp?.employeeId === empId) setEditingComp(nextComp);
        return nextComp;
      })
    );
  };

  // Hitung Gap Kompetensi
  const skillGaps = competencies.flatMap((c) =>
    c.skills
      .filter((s) => s.gap > 0)
      .map((s) => ({
        employeeId: c.employeeId,
        employeeName: c.employeeName,
        position: c.position,
        skillName: s.skillName,
        actualLevel: s.actualLevel,
        requiredLevel: s.requiredLevel,
        gap: s.gap,
      }))
  );

  const avgCompetency =
    competencies.length > 0
      ? Math.round(
          competencies.reduce((s, c) => s + c.overallCompetencyPct, 0) / competencies.length
        )
      : 0;

  const filteredTrainings = trainings.filter((t) => matchesPeriodFilter(t.scheduleDate, periodFilter));

  const handleExportTrainingsCsv = () => {
    downloadCsv(
      `pelatihan-sdm-${new Date().toISOString().slice(0, 10)}.csv`,
      ['ID', 'Judul Pelatihan', 'Target Skill', 'Trainer', 'Departemen', 'Jadwal', 'Durasi (Jam)', 'Status', 'Efektivitas (%)'],
      filteredTrainings.map((t) => [
        t.id,
        t.title,
        t.targetSkillName,
        t.trainer,
        t.targetDepartment,
        t.scheduleDate,
        t.durationHours,
        t.status,
        t.effectivenessScore,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <PeriodFilterBar
        value={periodFilter}
        onChange={setPeriodFilter}
        totalCount={trainings.length}
        filteredCount={filteredTrainings.length}
        label="Periode Jadwal Pelatihan"
        onExportCsv={handleExportTrainingsCsv}
        exportLabel="Tarik Data Pelatihan (CSV)"
      />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-emerald-600" />
            <span>Manajemen Pelatihan &amp; Matriks Kompetensi</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
            <Link2 className="h-3.5 w-3.5 text-blue-600" />
            <span>
              Terhubung dengan Matriks Kompetensi (Skill Matrix ISO 9001:2026) pada sistem <strong>CloveERP</strong>.
            </span>
          </p>
        </div>

        <button
          onClick={() => openAddTrainingModal()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-semibold shadow-sm transition self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Buat Program Pelatihan</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs text-slate-500">Total Program Pelatihan</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{trainings.length} Program</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs text-slate-500">Pelatihan Selesai</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            {trainings.filter((t) => t.status === 'Completed').length} Selesai
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs text-slate-500">Rata-rata Kompetensi</p>
          <p className="text-2xl font-bold text-blue-700 mt-1">{avgCompetency}%</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs text-slate-500">Gap Skill Terdeteksi</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{skillGaps.length} Gap</p>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs">
        <button
          onClick={() => setActiveTab('training')}
          className={`px-4 py-2 rounded-lg font-semibold transition ${
            activeTab === 'training' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600'
          }`}
        >
          Daftar Program Pelatihan ({trainings.length})
        </button>
        <button
          onClick={() => setActiveTab('matrix')}
          className={`px-4 py-2 rounded-lg font-semibold transition ${
            activeTab === 'matrix' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
          }`}
        >
          Matriks Kompetensi CloveERP &amp; Gap ({skillGaps.length})
        </button>
      </div>

      {/* TAB 1: MANAJEMEN PELATIHAN */}
      {activeTab === 'training' && (
        <div className="space-y-4">
          {/* Gap Callout for Quick Scheduling */}
          {skillGaps.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <span>Rekomendasi Pelatihan Otomatis dari Gap Matriks Kompetensi CloveERP:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {skillGaps.map((g, idx) => (
                  <button
                    key={idx}
                    onClick={() => openAddTrainingModal(g.skillName, [g.employeeId])}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 px-3 py-1 rounded-xl transition"
                  >
                    <Sparkles className="h-3 w-3 text-amber-600" />
                    <span>
                      {g.employeeName}: {g.skillName} (Lv {g.actualLevel}/{g.requiredLevel}) &rarr; Jadwalkan
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTrainings.map((t) => {
              const participantNames = t.participantIds
                .map((id) => employees.find((e) => e.id === id)?.fullName || id)
                .join(', ');
              return (
                <div
                  key={t.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold text-emerald-700">{t.id}</span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                            t.status === 'Completed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : t.status === 'Ongoing'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {t.status}
                        </span>
                        <button
                          onClick={() => openEditTrainingModal(t)}
                          className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteTraining(t.id)}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900">{t.title}</h3>
                    <div className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg inline-block">
                      Target Skill: {t.targetSkillName}
                    </div>
                    <div className="text-xs text-slate-600 space-y-1 pt-1">
                      <p>
                        Trainer: <strong>{t.trainer}</strong> &middot; {t.durationHours} Jam
                      </p>
                      <p>
                        Jadwal: <strong>{t.scheduleDate}</strong> &middot; Dept: {t.targetDepartment}
                      </p>
                      <p>
                        Peserta: <strong>{participantNames || 'Belum ada peserta'}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">
                      Efektivitas:{' '}
                      <strong className="text-slate-800">
                        {t.effectivenessScore > 0 ? `${t.effectivenessScore}%` : 'Belum dinilai'}
                      </strong>
                    </span>

                    {t.status !== 'Completed' && (
                      <button
                        onClick={() => handleCompleteAndUpgradeSkill(t)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg transition"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Selesaikan &amp; Upgrade Skill</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: MATRIKS KOMPETENSI CLOVEERP */}
      {activeTab === 'matrix' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {competencies.map((comp) => (
            <div key={comp.employeeId} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">{comp.employeeName}</h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                      Sync: {comp.sourceSystem}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {comp.position} &middot; {comp.department}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {comp.overallCompetencyPct}%
                  </span>
                  <button
                    onClick={() => setEditingComp(comp)}
                    title="Edit Level Kompetensi"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {comp.skills.map((sk, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs gap-2">
                    <span className="text-slate-700 truncate">{sk.skillName}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-bold text-slate-800">
                        Lv {sk.actualLevel} / {sk.requiredLevel}
                      </span>
                      {sk.gap > 0 ? (
                        <button
                          onClick={() => openAddTrainingModal(sk.skillName, [comp.employeeId])}
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 hover:bg-amber-200 transition"
                        >
                          Gap -{sk.gap} (Latih)
                        </button>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          Kompeten
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah / Edit Program Pelatihan */}
      {isTrainingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl border border-slate-200 space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingTraining ? `Edit Pelatihan ${editingTraining.id}` : 'Buat Program Pelatihan Baru'}
              </h3>
              <button
                onClick={() => setIsTrainingModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveTraining} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Judul Program Pelatihan *</label>
                <input
                  type="text"
                  required
                  value={trnTitle}
                  onChange={(e) => setTrnTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-2.5"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Target Skill (Matriks Kompetensi CloveERP)
                </label>
                <input
                  type="text"
                  list="clove-skills-list"
                  value={trnTargetSkill}
                  onChange={(e) => setTrnTargetSkill(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-2.5"
                />
                <datalist id="clove-skills-list">
                  {allSkillNames.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Trainer / Penyelenggara</label>
                  <input
                    type="text"
                    value={trnTrainer}
                    onChange={(e) => setTrnTrainer(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-2.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Departemen Target</label>
                  <select
                    value={trnDept}
                    onChange={(e) => setTrnDept(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-2.5 bg-white"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tanggal Jadwal</label>
                  <input
                    type="date"
                    value={trnDate}
                    onChange={(e) => setTrnDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-2.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Durasi (Jam)</label>
                  <input
                    type="number"
                    min={1}
                    value={trnHours}
                    onChange={(e) => setTrnHours(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 p-2.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={trnStatus}
                    onChange={(e) => setTrnStatus(e.target.value as TrainingProgram['status'])}
                    className="w-full rounded-lg border border-slate-200 p-2.5 bg-white"
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Ongoing">Ongoing</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Pilih Peserta Karyawan ({trnParticipants.length} dipilih):
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto p-2.5 rounded-xl border border-slate-200 bg-slate-50">
                  {employees.map((emp) => (
                    <label key={emp.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={trnParticipants.includes(emp.id)}
                        onChange={() => handleToggleParticipant(emp.id)}
                        className="rounded text-emerald-600"
                      />
                      <span className="truncate font-medium text-slate-700">{emp.fullName}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsTrainingModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 font-medium text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                >
                  Simpan Program
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit Level Kompetensi */}
      {editingComp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Edit Matriks Kompetensi: {editingComp.employeeName}
                </h3>
                <p className="text-xs text-slate-500">Skor Keseluruhan: {editingComp.overallCompetencyPct}%</p>
              </div>
              <button onClick={() => setEditingComp(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              {editingComp.skills.map((sk, idx) => (
                <div key={idx} className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-800 truncate">{sk.skillName}</div>
                    <div className="text-[11px] text-slate-500">Target Wajib: Level {sk.requiredLevel}</div>
                  </div>
                  <select
                    value={sk.actualLevel}
                    onChange={(e) =>
                      handleUpdateSkillLevel(editingComp.employeeId, idx, Number(e.target.value))
                    }
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 font-bold bg-white"
                  >
                    <option value={1}>Lv 1 (Pemula)</option>
                    <option value={2}>Lv 2 (Dasar)</option>
                    <option value={3}>Lv 3 (Mahir)</option>
                    <option value={4}>Lv 4 (Ahli/Trainer)</option>
                  </select>
                </div>
              ))}
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setEditingComp(null)}
                className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
