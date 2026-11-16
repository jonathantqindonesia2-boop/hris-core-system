export interface CalculatePayrollInput {
  employeeId: string;
  basicSalary: number;
  fixedAllowances: number;
  overtimeHours: number;
  unpaidLeaveDays: number;
  ptkpStatus: 'TK/0' | 'K/0' | 'K/1' | 'K/2' | 'K/3';
}

export function calculatePayroll(input: CalculatePayrollInput) {
  const JP_SALARY_CAP = 10042300;
  const KES_SALARY_CAP = 12000000;

  // 1. Upah Lembur (Depnaker formula: 1/173 x gaji sebulan x 1.5)
  const hourlyRate = (input.basicSalary + input.fixedAllowances) / 173;
  const overtimePay = Math.round(input.overtimeHours * 1.5 * hourlyRate);

  // 2. Potongan Cuti Tanpa Gaji
  const dailyRate = input.basicSalary / 21;
  const unpaidLeaveDeduction = Math.round(input.unpaidLeaveDays * dailyRate);

  // 3. Penghasilan Bruto
  const grossSalary = input.basicSalary + input.fixedAllowances + overtimePay - unpaidLeaveDeduction;

  // 4. BPJS Ketenagakerjaan (Karyawan)
  const bpjsJHT = Math.round(input.basicSalary * 0.02); // 2% JHT
  const jpBasis = Math.min(input.basicSalary, JP_SALARY_CAP);
  const bpjsJP = Math.round(jpBasis * 0.01); // 1% JP

  // 5. BPJS Kesehatan (Karyawan 1%)
  const kesBasis = Math.min(input.basicSalary, KES_SALARY_CAP);
  const bpjsKesehatan = Math.round(kesBasis * 0.01);

  // 6. PPh 21 TER Kategori A
  let taxRate = 0.0;
  if (grossSalary > 12600000) taxRate = 0.07;
  else if (grossSalary > 10050000) taxRate = 0.05;
  else if (grossSalary > 9650000) taxRate = 0.04;
  else if (grossSalary > 8550000) taxRate = 0.03;
  else if (grossSalary > 7500000) taxRate = 0.02;
  else if (grossSalary > 6750000) taxRate = 0.015;
  else if (grossSalary > 6300000) taxRate = 0.01;
  else if (grossSalary > 5950000) taxRate = 0.0075;
  else if (grossSalary > 5650000) taxRate = 0.005;
  else if (grossSalary > 5400000) taxRate = 0.0025;

  const taxPPh21 = Math.round(grossSalary * taxRate);

  // 7. Total & Gaji Bersih
  const totalDeductions = bpjsJHT + bpjsJP + bpjsKesehatan + taxPPh21;
  const netSalary = grossSalary - totalDeductions;

  return {
    grossSalary,
    overtimePay,
    unpaidLeaveDeduction,
    taxRatePercentage: (taxRate * 100).toFixed(2),
    deductions: {
      bpjsJHT,
      bpjsJP,
      bpjsKesehatan,
      taxPPh21,
      totalDeductions,
    },
    netSalary,
  };
}
