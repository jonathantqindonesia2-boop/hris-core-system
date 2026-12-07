'use client';

import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Film,
  GraduationCap,
  HelpCircle,
  Link2,
  PlayCircle,
  Plus,
  Printer,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { useHrisOrgData } from '../../lib/hris-storage';
import {
  ElearningAttempt,
  ElearningCertificate,
  ElearningCourse,
  ElearningMaterial,
  ElearningMaterialType,
  ElearningQuizQuestion,
} from '../../lib/types';
import PeriodFilterBar, {
  DEFAULT_PERIOD_FILTER,
  PeriodFilterState,
  downloadCsv,
  matchesPeriodFilter,
} from '../../components/PeriodFilterBar';

export default function ElearningCenterPage() {
  const {
    employees,
    departments,
    competencies,
    setCompetencies,
    trainings,
    setTrainings,
    elearningCourses,
    setElearningCourses,
    elearningAttempts,
    setElearningAttempts,
    elearningCertificates,
    setElearningCertificates,
  } = useHrisOrgData();

  const [activeTab, setActiveTab] = useState<'courses' | 'history'>('courses');
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    elearningCourses[0]?.id || ''
  );
  const [periodFilter, setPeriodFilter] = useState<PeriodFilterState>(DEFAULT_PERIOD_FILTER);

  // Modals
  const [isAddCourseOpen, setIsAddCourseOpen] = useState(false);
  const [isUploadMaterialOpen, setIsUploadMaterialOpen] = useState(false);
  const [previewMaterial, setPreviewMaterial] = useState<ElearningMaterial | null>(null);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [isAddQuestionOpen, setIsAddQuestionOpen] = useState(false);
  const [previewCert, setPreviewCert] = useState<ElearningCertificate | null>(null);

  // Add Course Form
  const [crsCode, setCrsCode] = useState('');
  const [crsTitle, setCrsTitle] = useState('');
  const [crsDesc, setCrsDesc] = useState('');
  const [crsSkill, setCrsSkill] = useState('');
  const [crsDept, setCrsDept] = useState('Operations & Supply Chain');
  const [crsInstructor, setCrsInstructor] = useState('');
  const [crsPassing, setCrsPassing] = useState(75);
  const [crsLinkedTraining, setCrsLinkedTraining] = useState('');

  // Upload Material Form
  const [matTitle, setMatTitle] = useState('');
  const [matType, setMatType] = useState<ElearningMaterialType>('PDF');
  const [matFileName, setMatFileName] = useState('');
  const [matFileUrl, setMatFileUrl] = useState('');
  const [matFileSize, setMatFileSize] = useState<number | undefined>(undefined);

  // Add Question Form
  const [qText, setQText] = useState('');
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qOptC, setQOptC] = useState('');
  const [qOptD, setQOptD] = useState('');
  const [qCorrect, setQCorrect] = useState(0);

  // Active Quiz Taking State
  const [quizEmployeeId, setQuizEmployeeId] = useState(employees[0]?.id || 'emp-103');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<ElearningAttempt | null>(null);

  const activeCourse =
    elearningCourses.find((c) => c.id === selectedCourseId) || elearningCourses[0] || null;

  const allSkillNames = Array.from(
    new Set(competencies.flatMap((c) => c.skills.map((s) => s.skillName)))
  );

  // ==========================================
  // HANDLERS: KURSUS & UPLOAD MATERI
  // ==========================================
  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!crsTitle.trim()) return;
    const newCourse: ElearningCourse = {
      id: `EL-${Date.now().toString().slice(-4)}`,
      code: crsCode.trim().toUpperCase() || `EL-${elearningCourses.length + 1}`,
      title: crsTitle.trim(),
      description: crsDesc.trim() || 'Modul pelatihan digital terhubung matriks kompetensi.',
      targetSkillName: crsSkill.trim() || allSkillNames[0] || 'Kompetensi Teknis',
      targetDepartment: crsDept,
      instructor: crsInstructor.trim() || 'Tim HR & QA',
      passingScore: Math.max(50, Math.min(100, crsPassing)),
      linkedTrainingId: crsLinkedTraining || undefined,
      materials: [],
      quizQuestions: [],
    };
    setElearningCourses((prev) => [newCourse, ...prev]);
    setSelectedCourseId(newCourse.id);
    setIsAddCourseOpen(false);
    setCrsCode('');
    setCrsTitle('');
    setCrsDesc('');
  };

  const handleMaterialFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    let detectedType: ElearningMaterialType = 'PDF';
    if (['doc', 'docx'].includes(ext)) detectedType = 'WORD';
    else if (['mp4', 'webm', 'mov', 'avi', 'mkv'].includes(ext) || file.type.startsWith('video/'))
      detectedType = 'VIDEO';
    else if (ext === 'pdf' || file.type === 'application/pdf') detectedType = 'PDF';
    else {
      alert('Format tidak didukung. Mohon unggah file PDF (.pdf), Word (.doc/.docx), atau Video (.mp4/.webm).');
      return;
    }

    const blobUrl = URL.createObjectURL(file);
    setMatType(detectedType);
    setMatFileName(file.name);
    setMatFileUrl(blobUrl);
    setMatFileSize(file.size);
    if (!matTitle.trim()) setMatTitle(file.name.replace(/\.[^/.]+$/, ''));
  };

  const handleSaveMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourse || !matTitle.trim() || !matFileUrl.trim()) {
      alert('Mohon isi judul materi dan unggah file (PDF/Word/Video) atau masukkan URL!');
      return;
    }
    const newMat: ElearningMaterial = {
      id: `mat-${Date.now()}`,
      title: matTitle.trim(),
      type: matType,
      fileName: matFileName || `${matTitle.trim()}.${matType === 'VIDEO' ? 'mp4' : matType === 'WORD' ? 'docx' : 'pdf'}`,
      fileUrl: matFileUrl.trim(),
      fileSize: matFileSize,
      uploadedAt: new Date().toISOString().slice(0, 10),
    };
    setElearningCourses((prev) =>
      prev.map((c) =>
        c.id === activeCourse.id ? { ...c, materials: [...c.materials, newMat] } : c
      )
    );
    setIsUploadMaterialOpen(false);
    setMatTitle('');
    setMatFileName('');
    setMatFileUrl('');
    setMatFileSize(undefined);
  };

  const handleDeleteMaterial = (matId: string) => {
    if (!activeCourse) return;
    setElearningCourses((prev) =>
      prev.map((c) =>
        c.id === activeCourse.id
          ? { ...c, materials: c.materials.filter((m) => m.id !== matId) }
          : c
      )
    );
  };

  // ==========================================
  // HANDLERS: GENERATOR SOAL & UJIAN ONLINE
  // ==========================================
  const handleAutoGenerateQuestions = () => {
    if (!activeCourse) return;
    const topic = activeCourse.targetSkillName || activeCourse.title;
    const generated: ElearningQuizQuestion[] = [
      {
        id: `q-gen-${Date.now()}-1`,
        question: `Apa tujuan utama penerapan kompetensi "${topic}" dalam standar operasional perusahaan?`,
        options: [
          'Menjamin konsistensi mutu, keselamatan kerja (K3), dan efisiensi operasional',
          'Menghilangkan seluruh pencatatan dokumen mutu',
          'Mengurangi pengawasan supervisor lapangan',
          'Menambah waktu henti (downtime) mesin produksi',
        ],
        correctIndex: 0,
      },
      {
        id: `q-gen-${Date.now()}-2`,
        question: `Langkah pertama yang wajib dilakukan sebelum menjalankan prosedur "${topic}" adalah...`,
        options: [
          'Langsung mengoperasikan tanpa memeriksa kondisi alat',
          'Memeriksa kesiapan alat, SOP terkini, dan penggunaan APD yang sesuai',
          'Menunggu akhir bulan untuk evaluasi',
          'Mengabaikan parameter standar mutu',
        ],
        correctIndex: 1,
      },
      {
        id: `q-gen-${Date.now()}-3`,
        question: `Jika ditemukan penyimpangan atau ketidaksesuaian saat melaksanakan "${topic}", tindakan yang tepat adalah...`,
        options: [
          'Melanjutkan proses tanpa melapor',
          'Mencatat temuan, melakukan penahanan sementara, dan menerbitkan CAPA/laporan',
          'Menghapus data inspeksi dari sistem',
          'Menunggu komplain dari pelanggan terlebih dahulu',
        ],
        correctIndex: 1,
      },
      {
        id: `q-gen-${Date.now()}-4`,
        question: `Bagaimana keterkaitan antara "${topic}" dengan Matriks Kompetensi di CloveERP & HRIS?`,
        options: [
          'Tidak memiliki hubungan dengan penilaian kinerja',
          'Kelulusan pelatihan meningkatkan level aktual kompetensi dan menutup gap skill karyawan',
          'Hanya berlaku untuk karyawan kontrak',
          'Mengurangi kuota cuti tahunan karyawan',
        ],
        correctIndex: 1,
      },
      {
        id: `q-gen-${Date.now()}-5`,
        question: `Dokumen referensi utama yang menjadi acuan pelaksanaan "${topic}" harus berstatus...`,
        options: [
          'Draft tidak resmi',
          'Effective & Terkendali dalam E-Document (EDMS)',
          'Dokumen usang (Superseded)',
          'Catatan lisan tanpa verifikasi',
        ],
        correctIndex: 1,
      },
    ];

    setElearningCourses((prev) =>
      prev.map((c) =>
        c.id === activeCourse.id
          ? { ...c, quizQuestions: [...c.quizQuestions, ...generated] }
          : c
      )
    );
  };

  const handleAddManualQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourse || !qText.trim() || !qOptA.trim() || !qOptB.trim()) return;
    const newQ: ElearningQuizQuestion = {
      id: `q-${Date.now()}`,
      question: qText.trim(),
      options: [qOptA.trim(), qOptB.trim(), qOptC.trim() || '-', qOptD.trim() || '-'],
      correctIndex: qCorrect,
    };
    setElearningCourses((prev) =>
      prev.map((c) =>
        c.id === activeCourse.id
          ? { ...c, quizQuestions: [...c.quizQuestions, newQ] }
          : c
      )
    );
    setIsAddQuestionOpen(false);
    setQText('');
    setQOptA('');
    setQOptB('');
    setQOptC('');
    setQOptD('');
    setQCorrect(0);
  };

  const handleStartQuiz = () => {
    if (!activeCourse || activeCourse.quizQuestions.length === 0) {
      alert('Kursus ini belum memiliki soal ujian. Klik "Auto-Generate Soal Ujian" terlebih dahulu!');
      return;
    }
    setQuizAnswers({});
    setQuizResult(null);
    setIsQuizModalOpen(true);
  };

  const handleSubmitQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourse) return;
    const emp = employees.find((em) => em.id === quizEmployeeId) || employees[0];
    if (!emp) return;

    const total = activeCourse.quizQuestions.length;
    let correct = 0;
    activeCourse.quizQuestions.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) correct += 1;
    });
    const score = Math.round((correct / Math.max(1, total)) * 100);
    const passed = score >= activeCourse.passingScore;
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const todayStr = new Date().toISOString().slice(0, 10);

    let certId: string | undefined;
    let certNum: string | undefined;

    if (passed) {
      certId = `cert-${Date.now()}`;
      certNum = `CERT-HRIS-2026-${String(elearningCertificates.length + 1).padStart(4, '0')}`;
      const newCert: ElearningCertificate = {
        id: certId,
        certificateNumber: certNum,
        courseId: activeCourse.id,
        courseTitle: activeCourse.title,
        employeeId: emp.id,
        employeeName: emp.fullName,
        position: emp.position,
        targetSkillName: activeCourse.targetSkillName,
        score,
        issuedDate: todayStr,
      };
      setElearningCertificates((prev) => [newCert, ...prev]);

      // 1. Sinkronkan ke Matriks Kompetensi (Upgrade Level + Tambah Sertifikat)
      setCompetencies((prev) => {
        const exists = prev.some((c) => c.employeeId === emp.id);
        if (!exists) {
          return [
            ...prev,
            {
              employeeId: emp.id,
              employeeName: emp.fullName,
              position: emp.position,
              department: emp.department,
              sourceSystem: 'CloveERP',
              overallCompetencyPct: 100,
              certifications: [`${activeCourse.title} (${certNum})`],
              skills: [
                {
                  skillName: activeCourse.targetSkillName,
                  requiredLevel: 4,
                  actualLevel: 4,
                  gap: 0,
                },
              ],
            },
          ];
        }

        return prev.map((comp) => {
          if (comp.employeeId !== emp.id) return comp;
          const hasSkill = comp.skills.some((s) => s.skillName === activeCourse.targetSkillName);
          const updatedSkills = hasSkill
            ? comp.skills.map((sk) => {
                if (sk.skillName !== activeCourse.targetSkillName) return sk;
                const nextActual = Math.min(4, Math.max(sk.actualLevel, sk.requiredLevel));
                return {
                  ...sk,
                  actualLevel: nextActual,
                  gap: Math.max(0, sk.requiredLevel - nextActual),
                };
              })
            : [
                ...comp.skills,
                {
                  skillName: activeCourse.targetSkillName,
                  requiredLevel: 4,
                  actualLevel: 4,
                  gap: 0,
                },
              ];

          const totalReq = updatedSkills.reduce((s, sk) => s + sk.requiredLevel, 0);
          const totalAct = updatedSkills.reduce(
            (s, sk) => s + Math.min(sk.actualLevel, sk.requiredLevel),
            0
          );
          const pct = totalReq > 0 ? Math.round((totalAct / totalReq) * 100) : 100;
          const certLabel = `${activeCourse.title} (${certNum})`;
          return {
            ...comp,
            skills: updatedSkills,
            overallCompetencyPct: pct,
            certifications: comp.certifications.includes(certLabel)
              ? comp.certifications
              : [...comp.certifications, certLabel],
          };
        });
      });

      // 2. Sinkronkan ke History Pelaksanaan Pelatihan (trainings)
      setTrainings((prev) => {
        if (activeCourse.linkedTrainingId) {
          return prev.map((t) =>
            t.id === activeCourse.linkedTrainingId
              ? {
                  ...t,
                  status: 'Completed',
                  effectivenessScore: score,
                  participantIds: t.participantIds.includes(emp.id)
                    ? t.participantIds
                    : [...t.participantIds, emp.id],
                }
              : t
          );
        }
        return [
          {
            id: `TRN-EL-${Date.now().toString().slice(-4)}`,
            title: `[E-Learning] ${activeCourse.title}`,
            targetSkillName: activeCourse.targetSkillName,
            trainer: activeCourse.instructor,
            targetDepartment: activeCourse.targetDepartment,
            scheduleDate: todayStr,
            durationHours: 2,
            status: 'Completed',
            participantIds: [emp.id],
            effectivenessScore: score,
          },
          ...prev,
        ];
      });
    }

    const attempt: ElearningAttempt = {
      id: `att-el-${Date.now()}`,
      courseId: activeCourse.id,
      courseTitle: activeCourse.title,
      employeeId: emp.id,
      employeeName: emp.fullName,
      targetSkillName: activeCourse.targetSkillName,
      score,
      correctCount: correct,
      totalQuestions: total,
      passed,
      completedAt: nowStr,
      certificateId: certId,
      certificateNumber: certNum,
    };

    setElearningAttempts((prev) => [attempt, ...prev]);
    setQuizResult(attempt);
  };

  const handleDownloadCertificateHtml = (cert: ElearningCertificate) => {
    const html = `<!DOCTYPE html>
<html lang="id">
<head><meta charset="UTF-8"><title>Sertifikat ${cert.certificateNumber}</title>
<style>
  body { font-family: Georgia, serif; background: #f8fafc; display: flex; justify-content: center; padding: 40px; }
  .cert { width: 800px; background: #fff; border: 12px solid #065f46; padding: 48px; text-align: center; box-shadow: 0 20px 40px rgba(0,0,0,0.1); }
  .inner { border: 2px solid #d97706; padding: 36px; }
  h1 { color: #065f46; font-size: 32px; letter-spacing: 2px; margin-bottom: 8px; }
  .num { font-family: monospace; color: #64748b; font-size: 13px; margin-bottom: 24px; }
  .name { font-size: 28px; font-weight: bold; color: #0f172a; border-bottom: 2px solid #cbd5e1; display: inline-block; padding: 4px 32px; margin: 16px 0; }
  .course { font-size: 18px; font-weight: bold; color: #047857; margin: 12px 0; }
  .meta { font-size: 14px; color: #475569; margin-top: 20px; }
</style></head>
<body>
  <div class="cert"><div class="inner">
    <h1>SERTIFIKAT KELULUSAN</h1>
    <div class="num">No: ${cert.certificateNumber}</div>
    <p>Diberikan kepada:</p>
    <div class="name">${cert.employeeName}</div>
    <p>${cert.position}</p>
    <p>Telah menyelesaikan modul E-Learning &amp; lulus ujian sertifikasi kompetensi:</p>
    <div class="course">${cert.courseTitle}</div>
    <p>Kompetensi Terverifikasi: <strong>${cert.targetSkillName}</strong> (Skor: <strong>${cert.score}%</strong>)</p>
    <div class="meta">Diterbitkan oleh HRIS Enterprise &amp; CloveERP Academy pada ${cert.issuedDate}</div>
  </div></div>
</body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cert.certificateNumber}_${cert.employeeName.replace(/\s+/g, '_')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredCertificates = elearningCertificates.filter((c) =>
    matchesPeriodFilter(c.issuedDate, periodFilter)
  );
  const filteredAttempts = elearningAttempts.filter((a) =>
    matchesPeriodFilter(a.completedAt, periodFilter)
  );

  const handleExportElearningCsv = () => {
    downloadCsv(
      `history-elearning-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Waktu Selesai', 'Peserta', 'Kursus', 'Kompetensi', 'Skor (%)', 'Status', 'No. Sertifikat'],
      filteredAttempts.map((a) => [
        a.completedAt,
        a.employeeName,
        a.courseTitle,
        a.targetSkillName,
        a.score,
        a.passed ? 'LULUS' : 'REMEDIAL',
        a.certificateNumber || '-',
      ])
    );
  };

  return (
    <div className="space-y-6">
      <PeriodFilterBar
        value={periodFilter}
        onChange={setPeriodFilter}
        totalCount={elearningAttempts.length}
        filteredCount={filteredAttempts.length}
        label="Periode Sertifikat & History Ujian"
        onExportCsv={handleExportElearningCsv}
        exportLabel="Tarik History Ujian (CSV)"
      />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <PlayCircle className="h-6 w-6 text-emerald-600" />
            <span>E-Learning Center &amp; Sertifikasi Kompetensi</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
            <Link2 className="h-3.5 w-3.5 text-blue-600" />
            <span>
              Upload materi PDF/Word/Video, generate &amp; kerjakan ujian online, terbitkan sertifikat, dan sinkron otomatis ke Matriks Kompetensi &amp; History Pelatihan.
            </span>
          </p>
        </div>

        <button
          onClick={() => setIsAddCourseOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-semibold shadow-sm transition self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Buat Kursus E-Learning</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 print:hidden">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs text-slate-500">Kursus E-Learning</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{elearningCourses.length} Modul</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs text-slate-500">Total Materi (PDF/Word/Video)</p>
          <p className="text-2xl font-bold text-blue-700 mt-1">
            {elearningCourses.reduce((s, c) => s + c.materials.length, 0)} File
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs text-slate-500">Ujian Dikerjakan</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{elearningAttempts.length} Kali</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs text-slate-500">Sertifikat Diterbitkan</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{elearningCertificates.length} Sertifikat</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs print:hidden">
        <button
          onClick={() => setActiveTab('courses')}
          className={`px-4 py-2 rounded-lg font-semibold transition ${
            activeTab === 'courses' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600'
          }`}
        >
          Katalog Kursus, Materi &amp; Ujian
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-lg font-semibold transition ${
            activeTab === 'history' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
          }`}
        >
          Sertifikat &amp; History Pelaksanaan ({elearningCertificates.length} Sertifikat)
        </button>
      </div>

      {/* TAB 1: KURSUS, MATERI & UJIAN */}
      {activeTab === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 print:hidden">
          {/* Left Course Selector */}
          <div className="lg:col-span-4 space-y-3">
            {elearningCourses.map((course) => {
              const isSelected = activeCourse?.id === course.id;
              return (
                <button
                  key={course.id}
                  onClick={() => setSelectedCourseId(course.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition ${
                    isSelected
                      ? 'bg-emerald-50/70 border-emerald-400 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono font-bold text-emerald-700">{course.code}</span>
                    <span className="text-slate-500">{course.materials.length} Materi &middot; {course.quizQuestions.length} Soal</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-1">{course.title}</h3>
                  <p className="text-[11px] text-blue-700 font-semibold mt-1.5 truncate">
                    Kompetensi: {course.targetSkillName}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right Course Detail: Materials + Quiz */}
          {activeCourse && (
            <div className="lg:col-span-8 space-y-5">
              {/* Course Header */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                      Link Matriks Kompetensi: {activeCourse.targetSkillName}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 mt-2">{activeCourse.title}</h3>
                    <p className="text-xs text-slate-600 mt-1">{activeCourse.description}</p>
                    <p className="text-[11px] text-slate-500 mt-2">
                      Instruktur: <strong>{activeCourse.instructor}</strong> &middot; Dept:{' '}
                      {activeCourse.targetDepartment} &middot; KKM Lulus: <strong>{activeCourse.passingScore}%</strong>
                    </p>
                  </div>
                </div>
              </div>

              {/* Materi Pembelajaran (PDF / Word / Video) */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Modul Materi Pembelajaran (PDF, Word &amp; Video)
                    </h4>
                    <p className="text-xs text-slate-500">
                      Klik materi untuk melihat PDF, memutar Video, atau mengunduh dokumen Word langsung di aplikasi.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsUploadMaterialOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Materi (PDF/Word/Video)</span>
                  </button>
                </div>

                {activeCourse.materials.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-4 text-center">
                    Belum ada materi diunggah. Klik &ldquo;Upload Materi&rdquo; untuk menambahkan PDF, Word, atau Video.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {activeCourse.materials.map((mat) => (
                      <div
                        key={mat.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-100/70 transition"
                      >
                        <button
                          onClick={() => setPreviewMaterial(mat)}
                          className="flex items-center gap-3 text-left min-w-0 flex-1"
                        >
                          <div
                            className={`p-2 rounded-xl shrink-0 ${
                              mat.type === 'VIDEO'
                                ? 'bg-purple-100 text-purple-700'
                                : mat.type === 'WORD'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {mat.type === 'VIDEO' ? (
                              <Film className="h-4 w-4" />
                            ) : (
                              <FileText className="h-4 w-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 truncate hover:text-blue-700">
                              {mat.title}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              [{mat.type}] {mat.fileName} &middot; Diunggah: {mat.uploadedAt}
                            </div>
                          </div>
                        </button>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => setPreviewMaterial(mat)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 text-[11px] font-semibold"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>{mat.type === 'VIDEO' ? 'Putar' : 'Lihat'}</span>
                          </button>
                          <button
                            onClick={() => handleDeleteMaterial(mat.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bank Soal & Ujian Online */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Ujian Online &amp; Generator Soal Otomatis ({activeCourse.quizQuestions.length} Soal)
                    </h4>
                    <p className="text-xs text-slate-500">
                      Generate soal otomatis atau tambah manual, lalu kerjakan ujian langsung untuk menerbitkan sertifikat.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={handleAutoGenerateQuestions}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition"
                    >
                      <Wand2 className="h-3.5 w-3.5" />
                      <span>Auto-Generate 5 Soal</span>
                    </button>
                    <button
                      onClick={() => setIsAddQuestionOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Soal Manual</span>
                    </button>
                    <button
                      onClick={handleStartQuiz}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition"
                    >
                      <GraduationCap className="h-4 w-4" />
                      <span>Kerjakan Ujian Sekarang</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {activeCourse.quizQuestions.map((q, idx) => (
                    <div key={q.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-start justify-between gap-2">
                      <div>
                        <span className="font-bold text-slate-800">
                          {idx + 1}. {q.question}
                        </span>
                        <div className="text-[11px] text-emerald-700 mt-1">
                          Kunci: {q.options[q.correctIndex]}
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          setElearningCourses((prev) =>
                            prev.map((c) =>
                              c.id === activeCourse.id
                                ? {
                                    ...c,
                                    quizQuestions: c.quizQuestions.filter((item) => item.id !== q.id),
                                  }
                                : c
                            )
                          )
                        }
                        className="p-1 text-slate-400 hover:text-rose-600 shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SERTIFIKAT & HISTORY PELAKSANAAN PELATIHAN */}
      {activeTab === 'history' && (
        <div className="space-y-6 print:hidden">
          {/* Sertifikat Terbit */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-500" />
              <span>Sertifikat Kompetensi Terbit ({elearningCertificates.length})</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCertificates.map((cert) => (
                <div
                  key={cert.id}
                  className="p-4 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/60 to-amber-50/40 space-y-2"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono font-bold text-emerald-800">{cert.certificateNumber}</span>
                    <span className="font-bold text-amber-700">Skor: {cert.score}%</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{cert.employeeName}</h4>
                  <p className="text-[11px] text-slate-600">{cert.courseTitle}</p>
                  <p className="text-[10px] text-blue-700 font-semibold">
                    Skill: {cert.targetSkillName} &middot; Terbit: {cert.issuedDate}
                  </p>
                  <div className="pt-2 flex items-center gap-2">
                    <button
                      onClick={() => setPreviewCert(cert)}
                      className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Lihat &amp; Cetak</span>
                    </button>
                    <button
                      onClick={() => handleDownloadCertificateHtml(cert)}
                      className="p-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                      title="Unduh Sertifikat"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* History Pelaksanaan Ujian & Pelatihan */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">
                History Pelaksanaan Ujian E-Learning &amp; Pelatihan Terintegrasi
              </h3>
              <p className="text-xs text-slate-500">
                Semua hasil ujian terhubung otomatis ke Training History dan Matriks Kompetensi CloveERP.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <tr>
                    <th className="py-3 px-4">Waktu Selesai</th>
                    <th className="py-3 px-4">Peserta</th>
                    <th className="py-3 px-4">Kursus &amp; Kompetensi</th>
                    <th className="py-3 px-4 text-center">Skor Ujian</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4">No. Sertifikat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAttempts.map((att) => (
                    <tr key={att.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono text-slate-600">{att.completedAt}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">{att.employeeName}</td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800">{att.courseTitle}</div>
                        <div className="text-[10px] text-blue-700">{att.targetSkillName}</div>
                      </td>
                      <td className="py-3 px-4 text-center font-mono font-bold text-slate-900">
                        {att.score}% ({att.correctCount}/{att.totalQuestions})
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            att.passed
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {att.passed ? 'LULUS' : 'REMEDIAL'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-emerald-700 font-semibold">
                        {att.certificateNumber || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL BUAT KURSUS BARU */}
      {isAddCourseOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Buat Kursus E-Learning Baru</h3>
              <button onClick={() => setIsAddCourseOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateCourse} className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Kode Kursus</label>
                  <input
                    type="text"
                    placeholder="EL-003"
                    value={crsCode}
                    onChange={(e) => setCrsCode(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-2 font-mono font-bold"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Judul Kursus *</label>
                  <input
                    type="text"
                    required
                    value={crsTitle}
                    onChange={(e) => setCrsTitle(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-2"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Link Kompetensi (Matriks Kompetensi CloveERP)
                </label>
                <input
                  type="text"
                  list="el-skills"
                  value={crsSkill}
                  onChange={(e) => setCrsSkill(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-2"
                />
                <datalist id="el-skills">
                  {allSkillNames.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Departemen</label>
                  <select
                    value={crsDept}
                    onChange={(e) => setCrsDept(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-2 bg-white"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">KKM Lulus (%)</label>
                  <input
                    type="number"
                    min={50}
                    max={100}
                    value={crsPassing}
                    onChange={(e) => setCrsPassing(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 p-2 font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tautkan Jadwal Pelatihan (Opsional)</label>
                <select
                  value={crsLinkedTraining}
                  onChange={(e) => setCrsLinkedTraining(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-2 bg-white"
                >
                  <option value="">- Buat Log Pelatihan Otomatis Saat Lulus -</option>
                  {trainings.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.id}: {t.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Deskripsi Singkat</label>
                <textarea
                  rows={2}
                  value={crsDesc}
                  onChange={(e) => setCrsDesc(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddCourseOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold"
                >
                  Simpan Kursus
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL UPLOAD MATERI (PDF / WORD / VIDEO) */}
      {isUploadMaterialOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Upload Materi (PDF / Word / Video)
              </h3>
              <button
                onClick={() => setIsUploadMaterialOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveMaterial} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Judul Materi *</label>
                <input
                  type="text"
                  required
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-2.5"
                />
              </div>
              <div className="p-4 rounded-xl border border-dashed border-blue-300 bg-blue-50/40 space-y-2">
                <label className="font-semibold text-slate-700 block">
                  Pilih File dari Komputer (.pdf, .doc, .docx, .mp4, .webm)
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,video/*"
                  onChange={handleMaterialFileChange}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white cursor-pointer"
                />
                {matFileName && (
                  <p className="text-[11px] font-bold text-emerald-700">
                    Terpilih [{matType}]: {matFileName}
                  </p>
                )}
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Atau Masukkan URL Video / Dokumen (Opsional)
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={matFileUrl}
                  onChange={(e) => setMatFileUrl(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-2.5"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsUploadMaterialOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold"
                >
                  Simpan Materi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PREVIEW MATERI (PDF / VIDEO / WORD) */}
      {previewMaterial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-4xl rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                  {previewMaterial.type}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">{previewMaterial.title}</h3>
              </div>
              <button onClick={() => setPreviewMaterial(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {previewMaterial.type === 'VIDEO' && previewMaterial.fileUrl ? (
              <video
                controls
                src={previewMaterial.fileUrl}
                className="w-full max-h-[60vh] rounded-xl bg-black"
              />
            ) : previewMaterial.type === 'PDF' && previewMaterial.fileUrl ? (
              <iframe
                src={previewMaterial.fileUrl}
                title={previewMaterial.title}
                className="w-full h-[60vh] rounded-xl border border-slate-200"
              />
            ) : (
              <div className="p-8 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
                <FileText className="h-10 w-10 text-blue-600 mx-auto" />
                <p className="text-sm font-bold text-slate-800">{previewMaterial.fileName}</p>
                <p className="text-xs text-slate-500">
                  {previewMaterial.fileUrl
                    ? 'Dokumen Word siap diunduh dan dibuka di Microsoft Word / LibreOffice.'
                    : 'Materi contoh bawaan. Unggah file PDF/Word/Video asli melalui tombol Upload Materi untuk pratinjau penuh.'}
                </p>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              {previewMaterial.fileUrl && (
                <a
                  href={previewMaterial.fileUrl}
                  download={previewMaterial.fileName}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Unduh File</span>
                </a>
              )}
              <button
                onClick={() => setPreviewMaterial(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH SOAL MANUAL */}
      {isAddQuestionOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Tambah Soal Ujian Manual</h3>
              <button onClick={() => setIsAddQuestionOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddManualQuestion} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Pertanyaan *</label>
                <textarea
                  rows={2}
                  required
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input required placeholder="Opsi A *" value={qOptA} onChange={(e) => setQOptA(e.target.value)} className="rounded-lg border border-slate-200 p-2" />
                <input required placeholder="Opsi B *" value={qOptB} onChange={(e) => setQOptB(e.target.value)} className="rounded-lg border border-slate-200 p-2" />
                <input placeholder="Opsi C" value={qOptC} onChange={(e) => setQOptC(e.target.value)} className="rounded-lg border border-slate-200 p-2" />
                <input placeholder="Opsi D" value={qOptD} onChange={(e) => setQOptD(e.target.value)} className="rounded-lg border border-slate-200 p-2" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Kunci Jawaban Benar</label>
                <select value={qCorrect} onChange={(e) => setQCorrect(Number(e.target.value))} className="w-full rounded-lg border border-slate-200 p-2 bg-white">
                  <option value={0}>Opsi A</option>
                  <option value={1}>Opsi B</option>
                  <option value={2}>Opsi C</option>
                  <option value={3}>Opsi D</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsAddQuestionOpen(false)} className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600">Batal</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold">Simpan Soal</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL KERJAKAN UJIAN ONLINE */}
      {isQuizModalOpen && activeCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Ujian Online: {activeCourse.title}</h3>
                <p className="text-xs text-slate-500">KKM Kelulusan: {activeCourse.passingScore}% &middot; Lulus otomatis terbit sertifikat &amp; upgrade skill</p>
              </div>
              <button onClick={() => setIsQuizModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {!quizResult ? (
              <form onSubmit={handleSubmitQuiz} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Pilih Peserta Karyawan:</label>
                  <select
                    value={quizEmployeeId}
                    onChange={(e) => setQuizEmployeeId(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-2.5 bg-white font-semibold"
                  >
                    {employees.map((em) => (
                      <option key={em.id} value={em.id}>
                        {em.fullName} ({em.position})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
                  {activeCourse.quizQuestions.map((q, idx) => (
                    <div key={q.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <p className="font-bold text-slate-900">
                        {idx + 1}. {q.question}
                      </p>
                      <div className="space-y-1.5">
                        {q.options.map((opt, oIdx) => (
                          <label key={oIdx} className="flex items-center gap-2 cursor-pointer p-1.5 rounded-lg hover:bg-white">
                            <input
                              type="radio"
                              name={q.id}
                              required
                              checked={quizAnswers[q.id] === oIdx}
                              onChange={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                              className="text-emerald-600"
                            />
                            <span className="text-slate-700">{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button type="button" onClick={() => setIsQuizModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600">Batal</button>
                  <button type="submit" className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                    Kumpulkan &amp; Nilai Ujian
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center space-y-4 py-4">
                <div
                  className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${
                    quizResult.passed ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
                  }`}
                >
                  {quizResult.passed ? <Award className="h-9 w-9" /> : <HelpCircle className="h-9 w-9" />}
                </div>
                <div>
                  <h4 className="text-xl font-extrabold text-slate-900">
                    {quizResult.passed ? 'SELAMAT! ANDA LULUS' : 'BELUM LULUS (REMEDIAL)'}
                  </h4>
                  <p className="text-sm text-slate-600 mt-1">
                    Skor: <strong className="text-slate-900">{quizResult.score}%</strong> ({quizResult.correctCount} dari {quizResult.totalQuestions} benar)
                  </p>
                  {quizResult.passed && (
                    <p className="text-xs text-emerald-700 font-semibold mt-2">
                      Sertifikat {quizResult.certificateNumber} telah diterbitkan, Matriks Kompetensi &amp; History Pelatihan otomatis diperbarui!
                    </p>
                  )}
                </div>
                <div className="flex justify-center gap-2 pt-2">
                  {quizResult.passed && quizResult.certificateId && (
                    <button
                      onClick={() => {
                        const found = elearningCertificates.find((c) => c.id === quizResult.certificateId);
                        setIsQuizModalOpen(false);
                        if (found) setPreviewCert(found);
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                    >
                      Lihat Sertifikat Sekarang
                    </button>
                  )}
                  <button
                    onClick={() => setIsQuizModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL PREVIEW & CETAK SERTIFIKAT */}
      {previewCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-3xl rounded-3xl bg-white p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between print:hidden">
              <span className="text-xs font-bold text-slate-500 font-mono">{previewCert.certificateNumber}</span>
              <button onClick={() => setPreviewCert(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-8 border-emerald-900 p-2 rounded-2xl bg-gradient-to-br from-white via-emerald-50/30 to-amber-50/40">
              <div className="border-2 border-amber-500 p-8 rounded-xl text-center space-y-4">
                <div className="flex items-center justify-center gap-2 text-emerald-800 font-bold text-xs tracking-widest uppercase">
                  <Award className="h-5 w-5 text-amber-500" />
                  <span>HRIS Enterprise &amp; CloveERP Academy</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-serif font-extrabold text-emerald-950 tracking-wide">
                  SERTIFIKAT KELULUSAN
                </h2>
                <p className="text-xs font-mono text-slate-500">Nomor: {previewCert.certificateNumber}</p>
                <p className="text-xs text-slate-600 pt-2">Diberikan kepada:</p>
                <div className="text-2xl font-bold text-slate-900 border-b-2 border-slate-300 inline-block px-8 pb-1">
                  {previewCert.employeeName}
                </div>
                <p className="text-xs text-slate-500">{previewCert.position}</p>
                <p className="text-xs text-slate-600 max-w-lg mx-auto leading-relaxed">
                  Telah menyelesaikan pembelajaran modul E-Learning dan dinyatakan <strong>LULUS</strong> uji kompetensi pada program:
                </p>
                <div className="text-base font-bold text-emerald-800">{previewCert.courseTitle}</div>
                <div className="inline-block px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">
                  Kompetensi: {previewCert.targetSkillName} &middot; Nilai: {previewCert.score}%
                </div>
                <div className="pt-6 flex items-center justify-between text-xs text-slate-500 border-t border-slate-200/70">
                  <span>Tanggal Terbit: {previewCert.issuedDate}</span>
                  <span className="font-bold text-slate-800">VP of Human Capital &amp; QA Lead</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 print:hidden">
              <button
                onClick={() => handleDownloadCertificateHtml(previewCert)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-100"
              >
                <Download className="h-4 w-4" />
                <span>Unduh Sertifikat</span>
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
              >
                <Printer className="h-4 w-4" />
                <span>Cetak / Simpan PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
