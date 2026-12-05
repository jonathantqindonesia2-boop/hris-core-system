'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Clock,
  Gauge,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useHrisOrgData } from '../../lib/hris-storage';
import { JobdeskTask, TaskFrequency } from '../../lib/types';

export default function ManpowerRatioPage() {
  const {
    employees,
    positions,
    jobdesks,
    setJobdesks,
    availableHoursPerMonth,
    setAvailableHoursPerMonth,
  } = useHrisOrgData();

  const [selectedPositionId, setSelectedPositionId] = useState<string>('ALL');

  // Modal Tambah/Edit Jobdesk
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<JobdeskTask | null>(null);
  const [taskPositionId, setTaskPositionId] = useState('');
  const [taskName, setTaskName] = useState('');
  const [taskFrequency, setTaskFrequency] = useState<TaskFrequency>('Harian');
  const [taskMinutes, setTaskMinutes] = useState(60);
  const [taskOccurrences, setTaskOccurrences] = useState(22);

  const openAddTaskModal = (posId?: string) => {
    setEditingTask(null);
    setTaskPositionId(posId || positions[0]?.id || '');
    setTaskName('');
    setTaskFrequency('Harian');
    setTaskMinutes(60);
    setTaskOccurrences(22);
    setIsTaskModalOpen(true);
  };

  const openEditTaskModal = (task: JobdeskTask) => {
    setEditingTask(task);
    setTaskPositionId(task.positionId);
    setTaskName(task.taskName);
    setTaskFrequency(task.frequency);
    setTaskMinutes(task.minutesPerOccurrence);
    setTaskOccurrences(task.occurrencesPerMonth);
    setIsTaskModalOpen(true);
  };

  const handleFrequencyChange = (freq: TaskFrequency) => {
    setTaskFrequency(freq);
    if (freq === 'Harian') setTaskOccurrences(22);
    else if (freq === 'Mingguan') setTaskOccurrences(4);
    else setTaskOccurrences(1);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskName.trim() || !taskPositionId) return;

    if (editingTask) {
      const updated: JobdeskTask = {
        ...editingTask,
        positionId: taskPositionId,
        taskName: taskName.trim(),
        frequency: taskFrequency,
        minutesPerOccurrence: Math.max(1, taskMinutes),
        occurrencesPerMonth: Math.max(1, taskOccurrences),
      };
      setJobdesks((prev) => prev.map((t) => (t.id === editingTask.id ? updated : t)));
    } else {
      const newTask: JobdeskTask = {
        id: `jd-${Date.now()}`,
        positionId: taskPositionId,
        taskName: taskName.trim(),
        frequency: taskFrequency,
        minutesPerOccurrence: Math.max(1, taskMinutes),
        occurrencesPerMonth: Math.max(1, taskOccurrences),
      };
      setJobdesks((prev) => [...prev, newTask]);
    }
    setIsTaskModalOpen(false);
    setEditingTask(null);
  };

  const handleDeleteTask = (id: string) => {
    setJobdesks((prev) => prev.filter((t) => t.id !== id));
  };

  // Hitung Man Power Ratio per Jabatan
  const safeAvailHours = Math.max(1, availableHoursPerMonth);

  const positionEvaluations = positions.map((pos) => {
    const tasks = jobdesks.filter((j) => j.positionId === pos.id);
    const totalMinutes = tasks.reduce(
      (sum, t) => sum + t.minutesPerOccurrence * t.occurrencesPerMonth,
      0
    );
    const totalHoursNeeded = totalMinutes / 60;
    const manpowerRatio = totalHoursNeeded / safeAvailHours;
    const actualEmployees = employees.filter((e) => e.position === pos.title).length;
    const loadPerPersonPct =
      actualEmployees > 0 ? Math.round((manpowerRatio / actualEmployees) * 100) : manpowerRatio > 0 ? 999 : 0;

    let status: 'Understaffed' | 'Optimal' | 'Overstaffed' = 'Optimal';
    if (actualEmployees === 0 && manpowerRatio > 0) {
      status = 'Understaffed';
    } else if (manpowerRatio > actualEmployees * 1.1) {
      status = 'Understaffed';
    } else if (manpowerRatio < actualEmployees * 0.7 && actualEmployees > 0) {
      status = 'Overstaffed';
    }

    return {
      pos,
      tasks,
      totalMinutes,
      totalHoursNeeded,
      manpowerRatio,
      recommendedHeadcount: Math.max(1, Math.ceil(manpowerRatio)),
      actualEmployees,
      loadPerPersonPct,
      status,
    };
  });

  const totalHoursAllPositions = positionEvaluations.reduce((s, e) => s + e.totalHoursNeeded, 0);
  const totalFteNeeded = totalHoursAllPositions / safeAvailHours;
  const understaffedCount = positionEvaluations.filter((e) => e.status === 'Understaffed').length;

  const filteredTasks =
    selectedPositionId === 'ALL'
      ? jobdesks
      : jobdesks.filter((j) => j.positionId === selectedPositionId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Gauge className="h-6 w-6 text-emerald-600" />
            <span>Modul 07: Evaluasi Man Power Ratio (Workload Analysis)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Analisis beban kerja berbasis Jobdesk &amp; Waktu per Jabatan dibandingkan dengan jam kerja tersedia per bulan.
          </p>
        </div>

        <button
          onClick={() => openAddTaskModal(selectedPositionId !== 'ALL' ? selectedPositionId : undefined)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-semibold shadow-sm transition self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Jobdesk &amp; Waktu</span>
        </button>
      </div>

      {/* Formula & Editable Available Hours Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-slate-700 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold">
              <Calculator className="h-4 w-4" />
              <span>Formulasi Man Power Ratio (FTE)</span>
            </div>
            <p className="text-sm font-semibold">
              Man Power Ratio = Total Waktu Dibutuhkan Jobdesk (Jam/Bulan) &divide; Waktu Tersedia (Jam/Bulan)
            </p>
            <p className="text-[11px] text-slate-300">
              Terhubung langsung dengan Struktur Jabatan (Modul 06) dan Database Karyawan (Modul 01).
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-xl p-3.5 min-w-[240px]">
            <label className="text-[11px] font-semibold text-emerald-200 block mb-1">
              Waktu Tersedia / Bulan (Jam) — Dapat Diedit:
            </label>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-emerald-400 shrink-0" />
              <input
                type="number"
                min={1}
                max={400}
                value={availableHoursPerMonth}
                onChange={(e) => setAvailableHoursPerMonth(Math.max(1, Number(e.target.value) || 1))}
                className="w-24 px-2.5 py-1.5 rounded-lg bg-slate-900/80 border border-emerald-400/40 text-white font-bold text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <span className="text-xs text-slate-300">Jam / Bulan</span>
            </div>
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-white/10 text-xs">
          <div className="bg-white/5 rounded-xl p-3">
            <span className="text-slate-300 block text-[11px]">Total Beban Jobdesk</span>
            <span className="text-lg font-extrabold text-white">
              {totalHoursAllPositions.toFixed(1)} Jam/Bln
            </span>
          </div>
          <div className="bg-white/5 rounded-xl p-3">
            <span className="text-slate-300 block text-[11px]">Total Kebutuhan FTE</span>
            <span className="text-lg font-extrabold text-emerald-400">
              {totalFteNeeded.toFixed(2)} FTE
            </span>
          </div>
          <div className="bg-white/5 rounded-xl p-3">
            <span className="text-slate-300 block text-[11px]">Karyawan Aktual</span>
            <span className="text-lg font-extrabold text-white">{employees.length} Orang</span>
          </div>
          <div className="bg-white/5 rounded-xl p-3">
            <span className="text-slate-300 block text-[11px]">Jabatan Kurang Tenaga</span>
            <span className="text-lg font-extrabold text-amber-400">{understaffedCount} Jabatan</span>
          </div>
        </div>
      </div>

      {/* Tabel Evaluasi Man Power Ratio per Jabatan */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Rekapitulasi Man Power Ratio per Jabatan
            </h3>
            <p className="text-xs text-slate-500">
              Perbandingan beban kerja jam/bulan terhadap kapasitas waktu kerja dan jumlah karyawan aktual
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                <th className="py-3 px-4">Jabatan &amp; Departemen</th>
                <th className="py-3 px-4 text-center">Jml Jobdesk</th>
                <th className="py-3 px-4 text-right">Total Waktu (Jam/Bln)</th>
                <th className="py-3 px-4 text-center">Man Power Ratio (FTE)</th>
                <th className="py-3 px-4 text-center">Aktual vs Rek.</th>
                <th className="py-3 px-4 text-center">Beban / Orang</th>
                <th className="py-3 px-4 text-center">Status Evaluasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {positionEvaluations.map((ev) => (
                <tr key={ev.pos.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <span className="font-mono text-[11px] font-bold text-emerald-700">{ev.pos.code}</span>
                    <span className="font-bold text-slate-900 block">{ev.pos.title}</span>
                    <span className="text-[10px] text-slate-500">{ev.pos.department}</span>
                  </td>
                  <td className="py-3 px-4 text-center font-semibold text-slate-700">
                    {ev.tasks.length} Tugas
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                    {ev.totalHoursNeeded.toFixed(1)} jam
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="font-mono font-extrabold text-sm text-blue-700">
                      {ev.manpowerRatio.toFixed(2)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="font-bold text-slate-800">{ev.actualEmployees}</span>
                    <span className="text-slate-400"> / {ev.recommendedHeadcount} Org</span>
                  </td>
                  <td className="py-3 px-4 text-center font-bold">
                    <span
                      className={
                        ev.loadPerPersonPct > 110
                          ? 'text-rose-600'
                          : ev.loadPerPersonPct < 70
                          ? 'text-amber-600'
                          : 'text-emerald-600'
                      }
                    >
                      {ev.loadPerPersonPct === 999 ? 'Vacant' : `${ev.loadPerPersonPct}%`}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        ev.status === 'Understaffed'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : ev.status === 'Overstaffed'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {ev.status === 'Understaffed' ? (
                        <AlertTriangle className="h-3 w-3" />
                      ) : (
                        <CheckCircle2 className="h-3 w-3" />
                      )}
                      {ev.status === 'Understaffed'
                        ? 'Kurang Tenaga'
                        : ev.status === 'Overstaffed'
                        ? 'Kelebihan Tenaga'
                        : 'Optimal'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Daftar Jobdesk & Waktu (Dapat Diedit) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Rincian Jobdesk &amp; Waktu Pengerjaan per Jabatan
            </h3>
            <p className="text-xs text-slate-500">
              Tambahkan atau edit uraian tugas, frekuensi, dan durasi menit untuk menghitung Man Power Ratio.
            </p>
          </div>
          <select
            value={selectedPositionId}
            onChange={(e) => setSelectedPositionId(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700 bg-white"
          >
            <option value="ALL">Semua Jabatan</option>
            {positions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.code})
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                <th className="py-3 px-4">Jabatan</th>
                <th className="py-3 px-4">Uraian Jobdesk / Aktivitas</th>
                <th className="py-3 px-4 text-center">Frekuensi</th>
                <th className="py-3 px-4 text-right">Durasi / Aktivitas</th>
                <th className="py-3 px-4 text-center">Kali / Bulan</th>
                <th className="py-3 px-4 text-right">Total Jam / Bulan</th>
                <th className="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTasks.map((task) => {
                const pos = positions.find((p) => p.id === task.positionId);
                const totalHours = (task.minutesPerOccurrence * task.occurrencesPerMonth) / 60;
                return (
                  <tr key={task.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-semibold text-emerald-700">
                      {pos ? pos.title : 'Jabatan Dihapus'}
                    </td>
                    <td className="py-3 px-4 text-slate-800 font-medium">{task.taskName}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {task.frequency}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono">{task.minutesPerOccurrence} mnt</td>
                    <td className="py-3 px-4 text-center font-mono">{task.occurrencesPerMonth}x</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                      {totalHours.toFixed(1)} jam
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEditTaskModal(task)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Jobdesk */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingTask ? 'Edit Jobdesk & Waktu' : 'Tambah Jobdesk & Waktu Jabatan'}
              </h3>
              <button onClick={() => setIsTaskModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveTask} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Jabatan *</label>
                <select
                  required
                  value={taskPositionId}
                  onChange={(e) => setTaskPositionId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-2.5 bg-white"
                >
                  {positions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.code})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Uraian Jobdesk / Tugas *</label>
                <input
                  type="text"
                  required
                  placeholder="mis. Inspeksi kualitas rajangan cengkeh & pencatatan QC"
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-2.5"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Frekuensi</label>
                  <select
                    value={taskFrequency}
                    onChange={(e) => handleFrequencyChange(e.target.value as TaskFrequency)}
                    className="w-full rounded-lg border border-slate-200 p-2.5 bg-white"
                  >
                    <option value="Harian">Harian</option>
                    <option value="Mingguan">Mingguan</option>
                    <option value="Bulanan">Bulanan</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Menit / Kejadian</label>
                  <input
                    type="number"
                    min={1}
                    value={taskMinutes}
                    onChange={(e) => setTaskMinutes(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 p-2.5 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Kali / Bulan</label>
                  <input
                    type="number"
                    min={1}
                    value={taskOccurrences}
                    onChange={(e) => setTaskOccurrences(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 p-2.5 font-bold"
                  />
                </div>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
                Estimasi Beban Kerja: {((taskMinutes * taskOccurrences) / 60).toFixed(2)} Jam / Bulan (
                {(((taskMinutes * taskOccurrences) / 60 / safeAvailHours) * 100).toFixed(1)}% dari 1 FTE)
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 font-medium text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                >
                  Simpan Jobdesk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
