# 🏢 NEXA HRIS Enterprise Core System

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/jonathantqindonesia2-boop/hris-core-system)

Enterprise **Human Resource Information System (HRIS)** siap produksi yang dibangun dengan **Next.js 14 (App Router)**, **TypeScript**, dan **Tailwind CSS**. Kode dan arsitektur sistem ini diturunkan langsung dari cetak biru rekayasa perangkat lunak di dalam **Obsidian Vault** (`HRIS-Software-Development`).

---

## 🚀 Fitur Unggulan (Berdasarkan Modul Rekayasa)

* **Dashboard Eksekutif**: Ringkasan metrik real-time karyawan aktif, persentase kehadiran hari ini, pengajuan cuti tertunda, dan estimasi beban penggajian bulanan.
* **Modul 01: Core Employee Management**:
  * Registrasi karyawan baru dengan validasi data.
  * Penyaringan departemen dan pencarian cepat.
  * Tampilan gaji berbasis peran (RBAC) dengan penyamaran data PII.
* **Modul 02: Time Attendance & Leave Management**:
  * **Haversine Geofencing Engine**: Validasi jarak koordinat GPS perangkat terhadap radius kantor (maksimum 100 meter).
  * Evaluasi status keterlambatan otomatis.
  * Siklus persetujuan cuti berjenjang (*Pending*, *Approved*, *Rejected*).
* **Modul 03: Payroll Engine & Pajak PPh 21**:
  * Kalkulasi otomatis upah lembur sesuai regulasi Depnaker (1/173).
  * Potongan wajib BPJS Ketenagakerjaan (JHT 2%, JP 1% dengan batas upah).
  * Potongan BPJS Kesehatan (1% dengan plafon).
  * Perhitungan Pajak Penghasilan **PPh 21 skema TER (Tarif Efektif Rata-Rata)**.
  * Generator dan pencetakan Slip Gaji Digital (*Digital Payslip*).
* **Modul 04: Recruitment & Onboarding ATS**:
  * Papan Kanban pelacakan tahapan kandidat (*Applied* ➔ *Screening* ➔ *Interview* ➔ *Offering* ➔ *Hired*).
  * Otomatisasi konversi kandidat menjadi karyawan baru beserta inisialisasi checklist orientasi.
* **Modul 05: Performance Appraisal & OKR**:
  * Evaluasi kinerja terbobot: Capaian KPI Kerja (60%), Kompetensi (30%), dan Ulasan Rekan 360° (10%).
  * Penentuan predikat kinerja (*Outstanding*, *Exceeds*, *Meets*, *Needs Improvement*, *Unsatisfactory*) dan rekomendasi tindakan manajemen.

---

## 🛠️ Menjalankan Proyek Secara Lokal

### Prasyarat
- Node.js versi 18+ atau 20+
- npm atau pnpm

```bash
# 1. Kloning repositori
git clone https://github.com/jonathantqindonesia2-boop/hris-core-system.git
cd hris-core-system

# 2. Instal dependensi
npm install

# 3. Jalankan server pengembangan lokal
npm run dev
```

Buka peramban di `http://localhost:3000` untuk melihat aplikasi berjalan.

---

## ☁️ Hubungkan dan Deploy ke Vercel

1. Buka [Vercel Dashboard](https://vercel.com/new).
2. Klik **Add New Project** ➔ **Import Git Repository**.
3. Pilih repositori **`jonathantqindonesia2-boop/hris-core-system`**.
4. Framework Preset akan otomatis terdeteksi sebagai **Next.js**.
5. Klik **Deploy**. Aplikasi akan online dalam waktu kurang dari 2 menit!

Atau gunakan tombol 1-Click Deploy:
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/jonathantqindonesia2-boop/hris-core-system)

---

## 📜 Lisensi & Tata Kelola
Sistem ini mematuhi standar perlindungan data privasi UU PDP Indonesia & GDPR.
- **Lead Software Architect**: Andi Wijaya
- **VP of Human Capital**: Siti Rahma
- **Knowledge Base Source**: `C:\Users\user\Documents\Obsidian Vault\HRIS-Software-Development`
