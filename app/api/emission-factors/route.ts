/**
 * @swagger
 * /api/emission-factors:
 *   get:
 *     tags: [emission-factors]
 *     summary: 배출계수 목록 조회
 *     responses:
 *       200:
 *         description: EmissionFactor 배열 (validTo=null이면 현재 유효)
 */
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { EmissionFactor } from '@/types';

export async function GET() {
  try {
    const rows = await prisma.emissionFactor.findMany({
      orderBy: { id: 'asc' },
    });

    const factors: EmissionFactor[] = rows.map((row) => ({
      id: row.id,
      activityTypeId: row.activityTypeId,
      description: row.description ?? '',
      factor: Number(row.factor),
      unit: row.unit,
      version: row.version,
      validFrom: row.validFrom.toISOString().split('T')[0],
      validTo: row.validTo ? row.validTo.toISOString().split('T')[0] : null,
    }));

    return NextResponse.json(factors);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '배출계수 조회 실패' }, { status: 500 });
  }
}
