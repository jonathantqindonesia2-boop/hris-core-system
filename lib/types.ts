export interface Department {
  id: string;
  code: string;
  name: string;
  managerName: string;
  employeeCount: number;
}

export interface Employee {
  id: string;
  employeeNumber: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  employmentStatus: 'Permanent' | 'Contract' | 'Probation' | 'Intern';
  joinDate: string;
  baseSalary: number;
  ptkpStatus: 'TK/0' | 'K/0' | 'K/1' | 'K/2' | 'K/3';
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  clockIn: string;
  clockOut?: string;
  distanceMeters: number;
  status: 'Present' | 'Late' | 'Absent' | 'OnLeave';
  overtimeMinutes: number;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: 'Annual' | 'Sick' | 'Maternity' | 'Special';
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
}

export interface PayrollRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  periodMonth: number;
  periodYear: number;
  basicSalary: number;
  allowances: number;
  overtimePay: number;
  grossSalary: number;
  deductions: {
    bpjsJHT: number;
    bpjsJP: number;
    bpjsKesehatan: number;
    taxPPh21: number;
    totalDeductions: number;
  };
  netSalary: number;
  status: 'Draft' | 'Approved' | 'Disbursed';
}

export interface Candidate {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  positionApplied: string;
  department: string;
  stage: 'Applied' | 'Screening' | 'Interview' | 'Offering' | 'Hired';
  expectedSalary: number;
  appliedDate: string;
}

export type OrgLevel = 'Direksi' | 'Manajer' | 'Supervisor' | 'Staf & Operator';

export interface OrgPosition {
  id: string;
  code: string;
  title: string;
  department: string;
  level: OrgLevel;
  parentPositionId: string | null;
  headcountTarget: number;
}

export type TaskFrequency = 'Harian' | 'Mingguan' | 'Bulanan';

export interface JobdeskTask {
  id: string;
  positionId: string;
  taskName: string;
  frequency: TaskFrequency;
  minutesPerOccurrence: number;
  occurrencesPerMonth: number;
}

export interface CompetencySkillItem {
  skillName: string;
  requiredLevel: number; // 1-4
  actualLevel: number;   // 1-4
  gap: number;
}

export interface EmployeeCompetency {
  employeeId: string;
  employeeName: string;
  position: string;
  department: string;
  sourceSystem: 'CloveERP' | 'HRIS';
  skills: CompetencySkillItem[];
  overallCompetencyPct: number;
  certifications: string[];
}

export interface TrainingProgram {
  id: string;
  title: string;
  targetSkillName: string;
  trainer: string;
  targetDepartment: string;
  scheduleDate: string;
  durationHours: number;
  status: 'Scheduled' | 'Ongoing' | 'Completed';
  participantIds: string[];
  effectivenessScore: number;
}
