'use client';

import React, { useState } from 'react';
import {
  Building2,
  GitBranch,
  Network,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useHrisOrgData } from '../../lib/hris-storage';
import { OrgLevel, OrgPosition } from '../../lib/types';

export default function OrganizationPage() {
  const { employees, setEmployees, departments, positions, setPositions } = useHrisOrgData();

  const [viewMode, setViewMode] = useState<'tree' | 'table'>('tree');
  const [selectedDept, setSelectedDept] = useState<string>('ALL');

  // Modal Tambah/Edit Jabatan
  const [isPosModalOpen, setIsPosModalOpen] = useState(false);
  const [editingPos, setEditingPos] = useState<OrgPosition | null>(null);
  const [posCode, setPosCode] = useState('');
  const [posTitle, setPosTitle] = useState('');
  const [posDept, setPosDept] = useState('Human Capital & Organization');
  const [posLevel, setPosLevel] = useState<OrgLevel>('Supervisor');
  const [posParentId, setPosParentId] = useState<string>('');
  const [posHeadcount, setPosHeadcount] = useState(1);

  // Modal Tugaskan / Mutasi Karyawan ke Jabatan
  const [assigningPos, setAssigningPos] = useState<OrgPosition | null>(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');

  const openAddPosModal = (parentId: string | null = null) => {
    setEditingPos(null);
    setPosCode(`JAB-${String(positions.length + 1).padStart(2, '0')}`);
    setPosTitle('');
    setPosDept(departments[0]?.name || 'Human Capital & Organization');
    setPosLevel(parentId ? 'Supervisor' : 'Direksi');
    setPosParentId(parentId || '');
    setPosHeadcount(1);
    setIsPosModalOpen(true);
  };

  const openEditPosModal = (pos: OrgPosition) => {
    setEditingPos(pos);
    setPosCode(pos.code);
    setPosTitle(pos.title);
    setPosDept(pos.department);
    setPosLevel(pos.level);
    setPosParentId(pos.parentPositionId || '');
    setPosHeadcount(pos.headcountTarget);
    setIsPosModalOpen(true);
  };

  const handleSavePosition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!posTitle.trim() || !posCode.trim()) return;

    if (editingPos) {
      const oldTitle = editingPos.title;
      const newTitle = posTitle.trim();
      const updated: OrgPosition = {
        ...editingPos,
        code: posCode.trim().toUpperCase(),
        title: newTitle,
        department: posDept,
        level: posLevel,
        parentPositionId: posParentId || null,
        headcountTarget: Math.max(1, posHeadcount),
      };
      setPositions((prev) => prev.map((p) => (p.id === editingPos.id ? updated : p)));
      // Sinkronkan nama jabatan & departemen di database karyawan jika berubah
      setEmployees((prev) =>
        prev.map((emp) =>
          emp.position === oldTitle
            ? { ...emp, position: newTitle, department: posDept }
            : emp
        )
      );
    } else {
      const newPos: OrgPosition = {
        id: `pos-${Date.now()}`,
        code: posCode.trim().toUpperCase(),
        title: posTitle.trim(),
        department: posDept,
        level: posLevel,
        parentPositionId: posParentId || null,
        headcountTarget: Math.max(1, posHeadcount),
      };
      setPositions((prev) => [...prev, newPos]);
    }
    setIsPosModalOpen(false);
    setEditingPos(null);
  };

  const handleDeletePosition = (posId: string) => {
    setPositions((prev) =>
      prev
        .filter((p) => p.id !== posId)
        .map((p) => (p.parentPositionId === posId ? { ...p, parentPositionId: null } : p))
    );
  };

  const handleAssignEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigningPos || !selectedEmployeeId) return;
    setEmployees((prev) =>
      prev.map((emp) =>
        emp.id === selectedEmployeeId
          ? { ...emp, position: assigningPos.title, department: assigningPos.department }
          : emp
      )
    );
    setAssigningPos(null);
    setSelectedEmployeeId('');
  };

  const getLevelBadgeColor = (level: OrgLevel) => {
    switch (level) {
      case 'Direksi':
        return 'bg-slate-900 text-emerald-300 border-slate-700';
      case 'Manajer':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Supervisor':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Staf & Operator':
        return 'bg-amber-50 text-amber-700 border-amber-200';
    }
  };

  const filteredPositions = positions.filter(
    (p) => selectedDept === 'ALL' || p.department === selectedDept
  );

  // Recursive Org Tree Renderer
  const renderOrgNode = (pos: OrgPosition, depth = 0) => {
    const assigned = employees.filter((e) => e.position === pos.title);
    const children = filteredPositions.filter((p) => p.parentPositionId === pos.id);

    return (
      <div key={pos.id} className={depth > 0 ? 'ml-6 sm:ml-10 mt-3 border-l-2 border-emerald-200 pl-4' : 'mt-3'}>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                  {pos.code}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getLevelBadgeColor(
                    pos.level
                  )}`}
                >
                  {pos.level}
                </span>
                <span className="text-[11px] text-slate-500 font-medium">{pos.department}</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 mt-1.5">{pos.title}</h3>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                  assigned.length >= pos.headcountTarget
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                Terisi: {assigned.length} / {pos.headcountTarget} Org
              </span>
              <button
                onClick={() => {
                  setAssigningPos(pos);
                  setSelectedEmployeeId(employees[0]?.id || '');
                }}
                title="Tugaskan Karyawan ke Jabatan Ini"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-semibold transition"
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>Tugaskan</span>
              </button>
              <button
                onClick={() => openAddPosModal(pos.id)}
                title="Tambah Jabatan Bawahan"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold transition"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Bawahan</span>
              </button>
              <button
                onClick={() => openEditPosModal(pos)}
                title="Edit Jabatan"
                className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => handleDeletePosition(pos.id)}
                title="Hapus Jabatan"
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Assigned Employees Chips */}
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-400 mr-1">Pemangku Jabatan:</span>
            {assigned.length > 0 ? (
              assigned.map((emp) => (
                <span
                  key={emp.id}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-slate-100 text-slate-800 px-2.5 py-0.5 rounded-full"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {emp.fullName} ({emp.employeeNumber})
                </span>
              ))
            ) : (
              <span className="text-[11px] italic text-amber-600">
                Belum ada karyawan ditugaskan (Vacant)
              </span>
            )}
          </div>
        </div>

        {children.map((child) => renderOrgNode(child, depth + 1))}
      </div>
    );
  };

  const rootNodes = filteredPositions.filter(
    (p) => !p.parentPositionId || !filteredPositions.some((parent) => parent.id === p.parentPositionId)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Network className="h-6 w-6 text-emerald-600" />
            <span>Modul 06: Struktur Organisasi &amp; Manajemen Jabatan</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Pembentukan hierarki jabatan perusahaan yang dapat diedit dan terhubung langsung dengan Database Karyawan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs">
            <button
              onClick={() => setViewMode('tree')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                viewMode === 'tree' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              Bagan Hierarki
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                viewMode === 'table' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              Tabel Jabatan
            </button>
          </div>

          <button
            onClick={() => openAddPosModal(null)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-semibold shadow-sm transition"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Jabatan Baru</span>
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Total Posisi / Jabatan</p>
            <p className="text-2xl font-bold text-slate-900 mt-0.5">{positions.length} Jabatan</p>
          </div>
          <GitBranch className="h-8 w-8 text-emerald-500/80" />
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Total Kuota Headcount</p>
            <p className="text-2xl font-bold text-slate-900 mt-0.5">
              {positions.reduce((s, p) => s + p.headcountTarget, 0)} Orang
            </p>
          </div>
          <Building2 className="h-8 w-8 text-blue-500/80" />
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Karyawan Terpetakan</p>
            <p className="text-2xl font-bold text-emerald-700 mt-0.5">{employees.length} Karyawan</p>
          </div>
          <Users className="h-8 w-8 text-purple-500/80" />
        </div>
      </div>

      {/* Filter Departemen */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-slate-700">Filter Unit / Departemen:</span>
        <select
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="ALL">Semua Departemen</option>
          {departments.map((d) => (
            <option key={d.id} value={d.name}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      {/* View Content */}
      {viewMode === 'tree' ? (
        <div className="space-y-4">
          {rootNodes.map((root) => renderOrgNode(root, 0))}
          {rootNodes.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
              Belum ada jabatan pada departemen ini. Klik &ldquo;Tambah Jabatan Baru&rdquo; untuk memulai.
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="py-3 px-4">Kode &amp; Jabatan</th>
                  <th className="py-3 px-4">Departemen</th>
                  <th className="py-3 px-4">Level</th>
                  <th className="py-3 px-4">Atasan Langsung</th>
                  <th className="py-3 px-4">Pemangku (Aktual / Kuota)</th>
                  <th className="py-3 px-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPositions.map((pos) => {
                  const parent = positions.find((p) => p.id === pos.parentPositionId);
                  const assigned = employees.filter((e) => e.position === pos.title);
                  return (
                    <tr key={pos.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-emerald-700 block">{pos.code}</span>
                        <span className="font-semibold text-slate-900">{pos.title}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{pos.department}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getLevelBadgeColor(
                            pos.level
                          )}`}
                        >
                          {pos.level}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{parent ? parent.title : '- (Puncak)'}</td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-800">
                          {assigned.length} / {pos.headcountTarget}
                        </span>
                        <div className="text-[10px] text-slate-500">
                          {assigned.map((a) => a.fullName).join(', ') || 'Vacant'}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => openEditPosModal(pos)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeletePosition(pos.id)}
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
      )}

      {/* Modal Tambah / Edit Jabatan */}
      {isPosModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingPos ? `Edit Jabatan ${editingPos.code}` : 'Tambah Jabatan Struktur Organisasi'}
              </h3>
              <button onClick={() => setIsPosModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSavePosition} className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Kode Jabatan *</label>
                  <input
                    type="text"
                    required
                    value={posCode}
                    onChange={(e) => setPosCode(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-2.5 font-mono font-bold"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Nama Jabatan *</label>
                  <input
                    type="text"
                    required
                    value={posTitle}
                    onChange={(e) => setPosTitle(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-2.5"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Departemen</label>
                  <select
                    value={posDept}
                    onChange={(e) => setPosDept(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-2.5 bg-white"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Level Jabatan</label>
                  <select
                    value={posLevel}
                    onChange={(e) => setPosLevel(e.target.value as OrgLevel)}
                    className="w-full rounded-lg border border-slate-200 p-2.5 bg-white"
                  >
                    <option value="Direksi">Direksi</option>
                    <option value="Manajer">Manajer</option>
                    <option value="Supervisor">Supervisor</option>
                    <option value="Staf & Operator">Staf &amp; Operator</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Atasan Langsung (Parent)</label>
                  <select
                    value={posParentId}
                    onChange={(e) => setPosParentId(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-2.5 bg-white"
                  >
                    <option value="">- Tidak Ada (Posisi Puncak) -</option>
                    {positions
                      .filter((p) => p.id !== editingPos?.id)
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title} ({p.code})
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Kuota Headcount</label>
                  <input
                    type="number"
                    min={1}
                    value={posHeadcount}
                    onChange={(e) => setPosHeadcount(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 p-2.5"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsPosModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 font-medium text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                >
                  Simpan Jabatan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tugaskan Karyawan */}
      {assigningPos && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Tugaskan Karyawan ke {assigningPos.title}
              </h3>
              <button onClick={() => setAssigningPos(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAssignEmployee} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Pilih Karyawan dari Database
                </label>
                <select
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-2.5 bg-white"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.fullName} ({emp.employeeNumber}) - Saat ini: {emp.position}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAssigningPos(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 font-medium text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                >
                  Simpan Penugasan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
