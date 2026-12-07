'use client';

import React, { useState } from 'react';
import { initialEmployees } from '../../lib/store';
import { calculatePayroll } from '../../lib/payroll-calculator';
import { Banknote, Calculator, FileText, CheckCircle2, AlertCircle, Printer } from 'lucide-react';
import PeriodFilterBar, {
  DEFAULT_PERIOD_FILTER,
  PeriodFilterState,
  downloadCsv,
} from '../../components/PeriodFilterBar';

export default function PayrollPage() {
  const [selectedEmpId, setSelectedEmpId] = useState(initialEmployees[0].id);
  const [basicSalary, setBasicSalary] = useState(initialEmployees[0].baseSalary);
  const [allowances, setAllowances] = useState(3000000);
  const [overtimeHours, setOvertimeHours] = useState(10);
  const [unpaidLeaveDays, setUnpaidLeaveDays] = useState(0);
  const [ptkpStatus, setPtkpStatus] = useState<'TK/0' | 'K/0' | 'K/1' | 'K/2'>('K/1');
  const [periodFilter, setPeriodFilter] = useState<PeriodFilterState>({
    ...DEFAULT_PERIOD_FILTER,
    mode: 'MONTH',
  });

  const selectedEmp = initialEmployees.find((e) => e.id === selectedEmpId) || initialEmployees[0];

  const handleSelectEmployee = (id: string) => {
    setSelectedEmpId(id);
    const emp = initialEmployees.find((e) => e.id === id);
    if (emp) {
      setBasicSalary(emp.baseSalary);
      setPtkpStatus(emp.ptkpStatus as any);
    }
  };

  const result = calculatePayroll({
    employeeId: selectedEmp.id,
    basicSalary,
    fixedAllowances: allowances,
    overtimeHours,
    unpaidLeaveDays,
    ptkpStatus,
  });

  const handleExportPayrollCsv = () => {
    downloadCsv(
      `slip-gaji-${selectedEmp.employeeNumber}-${periodFilter.month || 'all'}.csv`,
      ['Periode', 'NIK', 'Nama', 'Gaji Pokok', 'Tunjangan', 'Lembur', 'Gaji Bruto', 'PPh 21', 'Total Potongan', 'Take Home Pay'],
      [
        [
          periodFilter.mode === 'MONTH' ? periodFilter.month : `${periodFilter.startDate || '-'} s/d ${periodFilter.endDate || '-'}`,
          selectedEmp.employeeNumber,
          selectedEmp.fullName,
          basicSalary,
          allowances,
          result.overtimePay,
          result.grossSalary,
          result.deductions.taxPPh21,
          result.deductions.totalDeductions,
          result.netSalary,
        ],
      ]
    );
  };

  return (
    <div className="space-y-6">
      <PeriodFilterBar
        value={periodFilter}
        onChange={setPeriodFilter}
        label="Periode Penggajian"
        onExportCsv={handleExportPayrollCsv}
        exportLabel="Tarik Rekap Gaji (CSV)"
      />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Payroll Engine &amp; Pajak PPh 21</h2>
          <p className="text-xs text-slate-500 mt-1">
            Mesin kalkulasi gaji otomatis sesuai regulasi: BPJS Ketenagakerjaan, BPJS Kesehatan, dan PPh 21 TER.
          </p>
        </div>

        <button
          onClick={() => alert('Batch Payroll untuk 5 departemen berhasil dijalankan secara paralel di background!')}
          className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition"
        >
          <Banknote className="h-4 w-4" />
          <span>Jalankan Batch Payroll Bulan Ini</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Calculator Input Form */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
            <Calculator className="h-4 w-4 text-emerald-600" />
            <span>Simulator Komputasi Gaji Karyawan</span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-600 font-medium mb-1">Pilih Karyawan:</label>
              <select
                value={selectedEmpId}
                onChange={(e) => handleSelectEmployee(e.target.value)}
                className="w-full rounded-lg border border-slate-200 p-2 focus:border-emerald-500 focus:outline-none"
              >
                {initialEmployees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.fullName} - {e.position}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-600 font-medium mb-1">Gaji Pokok (IDR):</label>
              <input
                type="number"
                value={basicSalary}
                onChange={(e) => setBasicSalary(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 p-2 font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-600 font-medium mb-1">Tunjangan Tetap (IDR):</label>
              <input
                type="number"
                value={allowances}
                onChange={(e) => setAllowances(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 p-2 font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 font-medium mb-1">Jam Lembur (Jam):</label>
                <input
                  type="number"
                  value={overtimeHours}
                  onChange={(e) => setOvertimeHours(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 p-2 font-mono focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-600 font-medium mb-1">Cuti Tanpa Gaji (Hari):</label>
                <input
                  type="number"
                  value={unpaidLeaveDays}
                  onChange={(e) => setUnpaidLeaveDays(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 p-2 font-mono focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-600 font-medium mb-1">Status PTKP:</label>
              <select
                value={ptkpStatus}
                onChange={(e) => setPtkpStatus(e.target.value as any)}
                className="w-full rounded-lg border border-slate-200 p-2 focus:border-emerald-500 focus:outline-none"
              >
                <option value="TK/0">TK/0 (Tidak Kawin - Tanpa Tanggungan)</option>
                <option value="K/0">K/0 (Kawin - Tanpa Tanggungan)</option>
                <option value="K/1">K/1 (Kawin - 1 Tanggungan)</option>
                <option value="K/2">K/2 (Kawin - 2 Tanggungan)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Digital Payslip Breakdown */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Slip Gaji Digital (Preview)</h3>
              <p className="text-xs text-slate-500">Periode: November 2026</p>
            </div>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Cetak Slip</span>
            </button>
          </div>

          {/* Employee Header */}
          <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50/70 p-3.5 rounded-lg border border-slate-100">
            <div>
              <p className="text-slate-500">Nama Karyawan:</p>
              <p className="font-semibold text-slate-900">{selectedEmp.fullName}</p>
              <p className="text-slate-500 mt-1">Nomor Induk:</p>
              <p className="font-mono text-slate-800">{selectedEmp.employeeNumber}</p>
            </div>
            <div>
              <p className="text-slate-500">Jabatan & Dept:</p>
              <p className="font-semibold text-slate-900">{selectedEmp.position}</p>
              <p className="text-slate-500 mt-1">Status PTKP:</p>
              <p className="font-semibold text-emerald-700">{ptkpStatus}</p>
            </div>
          </div>

          {/* Calculations Breakdown */}
          <div className="space-y-4 text-xs">
            {/* Penghasilan */}
            <div>
              <p className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-2 text-emerald-700">
                1. Komponen Penghasilan (Earnings)
              </p>
              <div className="space-y-1.5 divide-y divide-slate-100 text-slate-700">
                <div className="flex justify-between py-1">
                  <span>Gaji Pokok</span>
                  <span className="font-mono">Rp {basicSalary.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Tunjangan Tetap</span>
                  <span className="font-mono">Rp {allowances.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Upah Lembur ({overtimeHours} Jam)</span>
                  <span className="font-mono text-emerald-600">
                    + Rp {result.overtimePay.toLocaleString('id-ID')}
                  </span>
                </div>
                {result.unpaidLeaveDeduction > 0 && (
                  <div className="flex justify-between py-1">
                    <span>Potongan Cuti Tanpa Gaji</span>
                    <span className="font-mono text-red-600">
                      - Rp {result.unpaidLeaveDeduction.toLocaleString('id-ID')}
                    </span>
                  </div>
                )}
                <div className="flex justify-between py-1.5 font-bold text-slate-900 bg-slate-50 px-2 rounded">
                  <span>Total Penghasilan Bruto (Gross)</span>
                  <span className="font-mono">Rp {result.grossSalary.toLocaleString('id-ID')}</span>
                </div>
              </div>
            </div>

            {/* Potongan */}
            <div>
              <p className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-2 text-red-700">
                2. Komponen Potongan Wajib (Deductions)
              </p>
              <div className="space-y-1.5 divide-y divide-slate-100 text-slate-700">
                <div className="flex justify-between py-1">
                  <span>BPJS Ketenagakerjaan - JHT (2%)</span>
                  <span className="font-mono">Rp {result.deductions.bpjsJHT.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>BPJS Ketenagakerjaan - JP (1% cap)</span>
                  <span className="font-mono">Rp {result.deductions.bpjsJP.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>BPJS Kesehatan (1% cap)</span>
                  <span className="font-mono">Rp {result.deductions.bpjsKesehatan.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Pajak PPh 21 TER (Tarif {result.taxRatePercentage}%)</span>
                  <span className="font-mono text-red-600">
                    Rp {result.deductions.taxPPh21.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 font-bold text-red-800 bg-red-50/60 px-2 rounded">
                  <span>Total Pemotongan Gaji</span>
                  <span className="font-mono">
                    Rp {result.deductions.totalDeductions.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </div>

            {/* Net Salary Total */}
            <div className="rounded-xl bg-slate-900 p-4 text-white flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase text-slate-400">
                  Gaji Bersih Diterima (Take Home Pay)
                </p>
                <p className="text-xl font-bold text-emerald-400 font-mono mt-0.5">
                  Rp {result.netSalary.toLocaleString('id-ID')}
                </p>
              </div>
              <div className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 border border-emerald-500/30">
                Siap Ditransfer (Ready)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
