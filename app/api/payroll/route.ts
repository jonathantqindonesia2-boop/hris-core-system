import { NextResponse } from 'next/server';
import { calculatePayroll } from '@/lib/payroll-calculator';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = calculatePayroll({
      employeeId: body.employeeId || 'emp-demo',
      basicSalary: Number(body.basicSalary || 10000000),
      fixedAllowances: Number(body.fixedAllowances || 2000000),
      overtimeHours: Number(body.overtimeHours || 0),
      unpaidLeaveDays: Number(body.unpaidLeaveDays || 0),
      ptkpStatus: body.ptkpStatus || 'TK/0',
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Gagal melakukan kalkulasi payroll' },
      { status: 400 }
    );
  }
}
