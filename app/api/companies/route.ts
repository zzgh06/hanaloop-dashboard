/**
 * @swagger
 * /api/companies:
 *   get:
 *     tags: [companies]
 *     summary: 회사 목록 조회 (GhgEmission 집계 포함)
 *     responses:
 *       200:
 *         description: Company 배열 (emissions 필드에 월별·유형별 kgCO2e 포함)
 */
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { ActivityType, Company, GhgEmission } from '@/types';

export async function GET() {
  try {
    const [companies, activities, factors] = await Promise.all([
      prisma.company.findMany({ orderBy: { name: 'asc' } }),
      prisma.activity.findMany({ include: { activityType: true } }),
      prisma.emissionFactor.findMany({ where: { validTo: null } }),
    ]);

    const factorMap = new Map(factors.map((f) => [f.activityTypeId, Number(f.factor)]));

    const emissionMap = new Map<string, GhgEmission>();
    for (const activity of activities) {
      const yearMonth = activity.date.toISOString().slice(0, 7);
      const source = activity.activityType.name as ActivityType;
      const factor = factorMap.get(activity.activityTypeId) ?? 0;
      const co2e = Math.round(Number(activity.quantity) * factor * 100) / 100;
      const key = `${yearMonth}__${source}`;

      const existing = emissionMap.get(key);
      if (existing) {
        existing.emissions = Math.round((existing.emissions + co2e) * 100) / 100;
      } else {
        emissionMap.set(key, { yearMonth, source, emissions: co2e });
      }
    }

    const emissions = Array.from(emissionMap.values()).sort((a, b) =>
      a.yearMonth.localeCompare(b.yearMonth)
    );

    const result: Company[] = companies.map((c) => ({
      id: c.id,
      name: c.name,
      country: c.country,
      emissions,
    }));

    return NextResponse.json(result);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '회사 데이터 조회 실패' }, { status: 500 });
  }
}
