'use client';

import React, { useState } from 'react';
import { initialDepartments } from '../../lib/store';
import { useHrisOrgData } from '../../lib/hris-storage';
import { Employee } from '../../lib/types';
import { Search, Plus, Filter, Shield, Eye, EyeOff, UserPlus, CheckCircle2 } from 'lucide-react';
import PeriodFilterBar, {
  DEFAULT_PERIOD_FILTER,
  PeriodFilterState,
  downloadCsv,
  matchesPeriodFilter,
} from '../../components/PeriodFilterBar';

export default function EmployeesPage() {
  const { employees, setEmployees, positions } = useHrisOrgData();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [showSalary, setShowSalary] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [periodFilter, setPeriodFilter] = useState<PeriodFilterState>(DEFAULT_PERIOD_FILTER);

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    department: 'Engineering & Technology',
    position: '',
    employmentStatus: 'Permanent' as 'Permanent' | 'Contract' | 'Probation',
    baseSalary: 15000000,
    ptkpStatus: 'TK/0' as 'TK/0' | 'K/0' | 'K/1' | 'K/2',
  });

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      emp.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.employeeNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.position.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept === 'ALL' || emp.department === selectedDept;
    const matchesPeriod = matchesPeriodFilter(emp.joinDate, periodFilter);
    return matchesSearch && matchesDept && matchesPeriod;
  });

  const handleExportEmployeesCsv = () => {
    downloadCsv(
      `data-karyawan-${new Date().toISOString().slice(0, 10)}.csv`,
      ['NIK', 'Nama Lengkap', 'Email', 'Departemen', 'Jabatan', 'Status', 'Tanggal Bergabung'],
      filteredEmployees.map((e) => [
        e.employeeNumber,
        e.fullName,
        e.email,
        e.department,
        e.position,
        e.employmentStatus,
        e.joinDate,
      ])
    );
  };

  const handleCreateEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    const newEmp: Employee = {
      id: `emp-${Date.now()}`,
      employeeNumber: `EMP-2026-${String(employees.length + 1).padStart(3, '0')}`,
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone || '081200000000',
      department: formData.department,
      position: formData.position || 'Staff Specialist',
      employmentStatus: formData.employmentStatus,
      joinDate: new Date().toISOString().split('T')[0],
      baseSalary: Number(formData.baseSalary),
      ptkpStatus: formData.ptkpStatus,
    };

    setEmployees([newEmp, ...employees]);
    setIsModalOpen(false);
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      department: 'Engineering & Technology',
      position: '',
      employmentStatus: 'Permanent',
      baseSalary: 15000000,
      ptkpStatus: 'TK/0',
    });
  };

  return (
    <div className="space-y-6">
      <PeriodFilterBar
        value={periodFilter}
        onChange={setPeriodFilter}
        totalCount={employees.length}
        filteredCount={filteredEmployees.length}
        label="Periode Tanggal Bergabung Karyawan"
        onExportCsv={handleExportEmployeesCsv}
        exportLabel="Tarik Data Karyawan (CSV)"
      />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Core Employee Management</h2>
          <p className="text-xs text-slate-500 mt-1">
            Pengelolaan data induk karyawan, struktur organisasi, dan enkripsi PII terintegrasi.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowSalary(!showSalary)}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            {showSalary ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            <span>{showSalary ? 'Sembunyikan Gaji' : 'Tampilkan Gaji (RBAC)'}</span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-emerald-600/30 hover:bg-emerald-700 transition"
          >
            <UserPlus className="h-4 w-4" />
            <span>Tambah Karyawan Baru</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama, NIK, atau jabatan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="h-4 w-4 text-slate-400" />
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white py-2 px-3 text-xs text-slate-700 focus:border-emerald-500 focus:outline-none"
          >
            <option value="ALL">Semua Departemen</option>
            {initialDepartments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <span className="text-xs text-slate-500 ml-auto">
          Menampilkan <strong>{filteredEmployees.length}</strong> karyawan
        </span>
      </div>

      {/* Employee Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/75 text-slate-600 uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">No. Karyawan</th>
                <th className="py-3 px-4">Nama Lengkap & Email</th>
                <th className="py-3 px-4">Departemen</th>
                <th className="py-3 px-4">Jabatan</th>
                <th className="py-3 px-4">Status Kerja</th>
                <th className="py-3 px-4">Tgl Bergabung</th>
                <th className="py-3 px-4 text-right">Gaji Pokok (IDR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredEmployees.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-50/75 transition">
                  <td className="py-3.5 px-4 font-mono font-medium text-slate-900">
                    {emp.employeeNumber}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-slate-900">{emp.fullName}</p>
                    <p className="text-[11px] text-slate-400">{emp.email}</p>
                  </td>
                  <td className="py-3.5 px-4">{emp.department}</td>
                  <td className="py-3.5 px-4 font-medium text-slate-800">{emp.position}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        emp.employmentStatus === 'Permanent'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : emp.employmentStatus === 'Contract'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {emp.employmentStatus}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">{emp.joinDate}</td>
                  <td className="py-3.5 px-4 text-right font-mono font-medium">
                    {showSalary ? (
                      `Rp ${emp.baseSalary.toLocaleString('id-ID')}`
                    ) : (
                      <span className="text-slate-400 font-sans italic">•••••••• (Enkripsi)</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add Employee */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-base font-bold text-slate-900">Registrasi Karyawan Baru</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateEmployee} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Budi Pratama"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 p-2.5 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Email Perusahaan</label>
                  <input
                    type="email"
                    required
                    placeholder="nama@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 p-2.5 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">No. Handphone</label>
                  <input
                    type="text"
                    placeholder="0812..."
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 p-2.5 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Departemen</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 p-2.5 focus:border-emerald-500 focus:outline-none"
                  >
                    {initialDepartments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Jabatan (Struktur Organisasi)</label>
                  <select
                    required
                    value={formData.position}
                    onChange={(e) => {
                      const posTitle = e.target.value;
                      const matched = positions.find((p) => p.title === posTitle);
                      setFormData({
                        ...formData,
                        position: posTitle,
                        department: matched ? matched.department : formData.department,
                      });
                    }}
                    className="w-full rounded-lg border border-slate-200 p-2.5 focus:border-emerald-500 focus:outline-none bg-white"
                  >
                    <option value="">-- Pilih Jabatan --</option>
                    {positions.map((p) => (
                      <option key={p.id} value={p.title}>
                        {p.title} ({p.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Status Kepegawaian</label>
                  <select
                    value={formData.employmentStatus}
                    onChange={(e) => setFormData({ ...formData, employmentStatus: e.target.value as any })}
                    className="w-full rounded-lg border border-slate-200 p-2.5 focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Permanent">Permanent</option>
                    <option value="Contract">Contract</option>
                    <option value="Probation">Probation</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Gaji Pokok (IDR)</label>
                  <input
                    type="number"
                    required
                    value={formData.baseSalary}
                    onChange={(e) => setFormData({ ...formData, baseSalary: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-200 p-2.5 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 font-medium text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-5 py-2 font-semibold text-white shadow-sm hover:bg-emerald-700"
                >
                  Simpan Karyawan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
