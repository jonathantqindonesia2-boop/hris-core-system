import { NextResponse } from 'next/server';
import { calculateHaversineDistance, OFFICE_COORDINATES, MAX_ALLOWED_RADIUS_METERS } from '@/lib/haversine';

export async function POST(request: Request) {
  try {
    const { employeeId, latitude, longitude } = await request.json();

    if (latitude === undefined || longitude === undefined) {
      return NextResponse.json(
        { success: false, message: 'Koordinat GPS latitude dan longitude wajib disertakan' },
        { status: 400 }
      );
    }

    const distanceMeters = calculateHaversineDistance(
      { latitude, longitude },
      OFFICE_COORDINATES
    );

    const isWithinRadius = distanceMeters <= MAX_ALLOWED_RADIUS_METERS;

    if (!isWithinRadius) {
      return NextResponse.json(
        {
          success: false,
          isWithinRadius: false,
          distanceMeters,
          message: `Presensi Ditolak! Anda berada di luar radius kantor (${distanceMeters}m). Batas maksimum: ${MAX_ALLOWED_RADIUS_METERS}m`,
        },
        { status: 403 }
      );
    }

    const now = new Date();
    const isLate = now.getHours() > 8 || (now.getHours() === 8 && now.getMinutes() > 30);

    return NextResponse.json({
      success: true,
      isWithinRadius: true,
      distanceMeters,
      timestamp: now.toISOString(),
      status: isLate ? 'Late' : 'Present',
      message: 'Presensi berhasil diverifikasi via Geofence GPS',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Gagal memproses data presensi' },
      { status: 500 }
    );
  }
}
