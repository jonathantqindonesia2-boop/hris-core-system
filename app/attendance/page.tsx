'use client';

import React, { useState } from 'react';
import { initialAttendances, initialLeaveRequests, initialEmployees } from '../../lib/store';
import { AttendanceRecord, LeaveRequest } from '../../lib/types';
import {
  calculateHaversineDistance,
  OFFICE_COORDINATES,
  MAX_ALLOWED_RADIUS_METERS,
} from '../../lib/haversine';
import {
  Clock,
  MapPin,
  CalendarCheck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Plus,
  Send
} from 'lucide-react';
import PeriodFilterBar, {
  DEFAULT_PERIOD_FILTER,
  PeriodFilterState,
  downloadCsv,
  matchesPeriodFilter,
} from '../../components/PeriodFilterBar';

export default function AttendancePage() {
  const [activeTab, setActiveTab] = useState<'attendance' | 'leave'>('attendance');
  const [attendances, setAttendances] = useState<AttendanceRecord[]>(initialAttendances);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(initialLeaveRequests);
  const [periodFilter, setPeriodFilter] = useState<PeriodFilterState>(DEFAULT_PERIOD_FILTER);

  // Simulated GPS Coordinates (Default: at office)
  const [userLat, setUserLat] = useState(-6.2154);
  const [userLon, setUserLon] = useState(106.8168);
  const [selectedEmpId, setSelectedEmpId] = useState(initialEmployees[0].id);
  const [clockInMessage, setClockInMessage] = useState<{ text: string; success: boolean } | null>(null);

  // Leave Form State
  const [leaveType, setLeaveType] = useState<'Annual' | 'Sick' | 'Special'>('Annual');
  const [startDate, setStartDate] = useState('2026-11-25');
  const [endDate, setEndDate] = useState('2026-11-26');
  const [leaveReason, setLeaveReason] = useState('');

  // Calculate live distance
  const currentDistance = calculateHaversineDistance(
    { latitude: userLat, longitude: userLon },
    OFFICE_COORDINATES
  );
  const isWithinRadius = currentDistance <= MAX_ALLOWED_RADIUS_METERS;

  const handleClockIn = () => {
    const emp = initialEmployees.find((e) => e.id === selectedEmpId);
    if (!emp) return;

    if (!isWithinRadius) {
      setClockInMessage({
        text: `Presensi Ditolak! Anda berada sejauh ${currentDistance}m dari kantor (Batas maksimum ${MAX_ALLOWED_RADIUS_METERS}m).`,
        success: false,
      });
      return;
    }

    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    const isLate = now.getHours() > 8 || (now.getHours() === 8 && now.getMinutes() > 30);

    const newRecord: AttendanceRecord = {
      id: `att-${Date.now()}`,
      employeeId: emp.id,
      employeeName: emp.fullName,
      date: now.toISOString().split('T')[0],
      clockIn: timeStr,
      distanceMeters: currentDistance,
      status: isLate ? 'Late' : 'Present',
      overtimeMinutes: 0,
    };

    setAttendances([newRecord, ...attendances]);
    setClockInMessage({
      text: `Presensi Berhasil! Tercatat pada ${timeStr} WIB (Jarak: ${currentDistance}m - Status: ${newRecord.status}).`,
      success: true,
    });
  };

  const handleCreateLeave = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = initialEmployees.find((e) => e.id === selectedEmpId);
    if (!emp) return;

    const newLeave: LeaveRequest = {
      id: `leave-${Date.now()}`,
      employeeId: emp.id,
      employeeName: emp.fullName,
      leaveType,
      startDate,
      endDate,
      totalDays: 2,
      reason: leaveReason || 'Keperluan pribadi',
      status: 'Pending',
      createdAt: new Date().toISOString().split('T')[0],
    };

    setLeaveRequests([newLeave, ...leaveRequests]);
    setLeaveReason('');
  };

  const handleLeaveAction = (id: string, newStatus: 'Approved' | 'Rejected') => {
    setLeaveRequests(
      leaveRequests.map((l) => (l.id === id ? { ...l, status: newStatus } : l))
    );
  };

  const filteredAttendances = attendances.filter((a) => matchesPeriodFilter(a.date, periodFilter));
  const filteredLeaves = leaveRequests.filter((l) => matchesPeriodFilter(l.startDate, periodFilter));

  const handleExportAttendanceCsv = () => {
    if (activeTab === 'attendance') {
      downloadCsv(
        `presensi-${new Date().toISOString().slice(0, 10)}.csv`,
        ['Tanggal', 'Karyawan', 'Jam Masuk', 'Jam Keluar', 'Jarak (m)', 'Status'],
        filteredAttendances.map((a) => [
          a.date,
          a.employeeName,
          a.clockIn,
          a.clockOut || '-',
          a.distanceMeters,
          a.status,
        ])
      );
    } else {
      downloadCsv(
        `pengajuan-cuti-${new Date().toISOString().slice(0, 10)}.csv`,
        ['Karyawan', 'Tipe Cuti', 'Mulai', 'Selesai', 'Hari', 'Status', 'Alasan'],
        filteredLeaves.map((l) => [
          l.employeeName,
          l.leaveType,
          l.startDate,
          l.endDate,
          l.totalDays,
          l.status,
          l.reason,
        ])
      );
    }
  };

  return (
    <div className="space-y-6">
      <PeriodFilterBar
        value={periodFilter}
        onChange={setPeriodFilter}
        totalCount={activeTab === 'attendance' ? attendances.length : leaveRequests.length}
        filteredCount={activeTab === 'attendance' ? filteredAttendances.length : filteredLeaves.length}
        label="Periode Presensi & Cuti"
        onExportCsv={handleExportAttendanceCsv}
        exportLabel="Tarik Data (CSV)"
      />
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Time Attendance &amp; Leave Management
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Validasi presensi radius Haversine (Geofencing GPS) dan persetujuan alur cuti terotomatisasi.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-4 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('attendance')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition ${
            activeTab === 'attendance'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock className="h-4 w-4" />
          <span>Presensi & Geofencing (GPS)</span>
        </button>
        <button
          onClick={() => setActiveTab('leave')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition ${
            activeTab === 'leave'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CalendarCheck className="h-4 w-4" />
          <span>Pengajuan & Persetujuan Cuti</span>
        </button>
      </div>

      {activeTab === 'attendance' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Geofence Simulator Widget */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
              <MapPin className="h-4 w-4 text-emerald-600" />
              <span>Simulasi Presensi GPS (Haversine)</span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 font-medium mb-1">Pilih Karyawan:</label>
                <select
                  value={selectedEmpId}
                  onChange={(e) => setSelectedEmpId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-2 focus:border-emerald-500 focus:outline-none"
                >
                  {initialEmployees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.fullName} ({e.position})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">
                  Uji Posisi Koordinat Karyawan:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setUserLat(-6.2155);
                      setUserLon(106.8166);
                    }}
                    className="rounded border border-slate-200 p-2 text-[11px] hover:bg-slate-50"
                  >
                    🏢 Di Kantor (0m)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUserLat(-6.219);
                      setUserLon(106.82);
                    }}
                    className="rounded border border-slate-200 p-2 text-[11px] hover:bg-slate-50"
                  >
                    🏠 Di Luar Radius (500m)
                  </button>
                </div>
              </div>

              {/* Distance Result Indicator */}
              <div
                className={`rounded-lg p-3 border ${
                  isWithinRadius
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Jarak ke Kantor:</span>
                  <span className="font-mono text-sm font-bold">{currentDistance} meter</span>
                </div>
                <p className="text-[11px] mt-1">
                  {isWithinRadius
                    ? '✅ Di dalam geofence (Radius maksimum 100m)'
                    : '❌ Di luar geofence (Presensi akan ditolak)'}
                </p>
              </div>

              {clockInMessage && (
                <div
                  className={`rounded-lg p-3 text-xs ${
                    clockInMessage.success
                      ? 'bg-emerald-100 text-emerald-900'
                      : 'bg-red-100 text-red-900'
                  }`}
                >
                  {clockInMessage.text}
                </div>
              )}

              <button
                onClick={handleClockIn}
                className="w-full rounded-lg bg-emerald-600 py-2.5 font-semibold text-white shadow-sm hover:bg-emerald-700 transition"
              >
                Clock-In Masuk Kerja Sekarang
              </button>
            </div>
          </div>

          {/* Attendance Log Table */}
          <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Log Presensi Terverifikasi Hari Ini</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">Nama Karyawan</th>
                    <th className="py-2.5 px-3">Jam Masuk</th>
                    <th className="py-2.5 px-3">Jam Keluar</th>
                    <th className="py-2.5 px-3">Jarak GPS</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAttendances.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-3 font-semibold text-slate-900">{a.employeeName}</td>
                      <td className="py-3 px-3 font-mono">{a.clockIn}</td>
                      <td className="py-3 px-3 font-mono text-slate-500">
                        {a.clockOut || 'Belum Clock-out'}
                      </td>
                      <td className="py-3 px-3 font-mono">{a.distanceMeters}m</td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            a.status === 'Present'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Leave Management Tab */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Leave Form */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
              <CalendarCheck className="h-4 w-4 text-emerald-600" />
              <span>Formulir Pengajuan Cuti</span>
            </div>

            <form onSubmit={handleCreateLeave} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 font-medium mb-1">Karyawan Pemohon:</label>
                <select
                  value={selectedEmpId}
                  onChange={(e) => setSelectedEmpId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-2 focus:border-emerald-500 focus:outline-none"
                >
                  {initialEmployees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.fullName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Jenis Cuti:</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value as any)}
                  className="w-full rounded-lg border border-slate-200 p-2 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="Annual">Cuti Tahunan (Annual Leave)</option>
                  <option value="Sick">Cuti Sakit (Sick Leave)</option>
                  <option value="Special">Cuti Khusus / Menikah / Duka</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Tanggal Mulai:</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-2 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Tanggal Selesai:</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-2 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Alasan Cuti:</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Tulis alasan singkat..."
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-2 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-emerald-600 py-2.5 font-semibold text-white shadow-sm hover:bg-emerald-700 transition"
              >
                Kirim Pengajuan Cuti
              </button>
            </form>
          </div>

          {/* Leave Approval Table */}
          <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Daftar Pengajuan Cuti & Approval</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">Nama Pemohon</th>
                    <th className="py-2.5 px-3">Jenis Cuti</th>
                    <th className="py-2.5 px-3">Periode</th>
                    <th className="py-2.5 px-3">Alasan</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Aksi Manajer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLeaves.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-3 font-semibold text-slate-900">{l.employeeName}</td>
                      <td className="py-3 px-3">{l.leaveType}</td>
                      <td className="py-3 px-3 text-slate-600">
                        {l.startDate} s/d {l.endDate} ({l.totalDays} hari)
                      </td>
                      <td className="py-3 px-3 text-slate-500">{l.reason}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            l.status === 'Approved'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : l.status === 'Rejected'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {l.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        {l.status === 'Pending' ? (
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => handleLeaveAction(l.id, 'Approved')}
                              className="rounded bg-emerald-50 p-1 text-emerald-700 hover:bg-emerald-100"
                              title="Setujui"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleLeaveAction(l.id, 'Rejected')}
                              className="rounded bg-red-50 p-1 text-red-700 hover:bg-red-100"
                              title="Tolak"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Selesai</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
