import { NextResponse } from 'next/server';
import { initialEmployees } from '@/lib/store';

export async function GET() {
  return NextResponse.json({
    success: true,
    data: initialEmployees,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newEmployee = {
      id: `emp-${Date.now()}`,
      employeeNumber: `EMP-2026-${String(initialEmployees.length + 1).padStart(3, '0')}`,
      ...body,
      joinDate: new Date().toISOString().split('T')[0],
    };

    return NextResponse.json(
      {
        success: true,
        message: 'Karyawan baru berhasil didaftarkan ke sistem HRIS',
        data: newEmployee,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Invalid employee request payload' },
      { status: 400 }
    );
  }
}
