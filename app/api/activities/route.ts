/**
 * @swagger
 * /api/activities:
 *   get:
 *     tags: [activities]
 *     summary: 활동 데이터 목록 조회
 *     responses:
 *       200:
 *         description: Activity 배열 (CO2e 미포함, 최신순)
 *   post:
 *     tags: [activities]
 *     summary: 활동 데이터 생성
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [date, activityTypeId, description, quantity, unit]
 *             properties:
 *               date:
 *                 type: string
 *                 example: "2025-01-15"
 *               activityTypeId:
 *                 type: integer
 *                 example: 1
 *               description:
 *                 type: string
 *               quantity:
 *                 type: number
 *               unit:
 *                 type: string
 *     responses:
 *       201:
 *         description: 생성된 Activity
 */
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { Activity, ActivityType } from '@/types';

export async function GET() {
  try {
    const rows = await prisma.activity.findMany({
      include: { activityType: true },
      orderBy: { date: 'desc' },
    });

    const activities: Activity[] = rows.map((row) => ({
      id: row.id,
      date: row.date.toISOString().split('T')[0],
      activityTypeId: row.activityTypeId,
      activityType: row.activityType.name as ActivityType,
      description: row.description ?? '',
      quantity: Number(row.quantity),
      unit: row.unit,
      createdAt: row.createdAt.toISOString(),
    }));

    return NextResponse.json(activities);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '활동 데이터 조회 실패' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      date: string;
      activityTypeId: number;
      description: string;
      quantity: number;
      unit: string;
    };

    const row = await prisma.activity.create({
      data: {
        date: new Date(body.date),
        activityTypeId: body.activityTypeId,
        description: body.description,
        quantity: body.quantity,
        unit: body.unit,
      },
      include: { activityType: true },
    });

    const activity: Activity = {
      id: row.id,
      date: row.date.toISOString().split('T')[0],
      activityTypeId: row.activityTypeId,
      activityType: row.activityType.name as ActivityType,
      description: row.description ?? '',
      quantity: Number(row.quantity),
      unit: row.unit,
      createdAt: row.createdAt.toISOString(),
    };

    return NextResponse.json(activity, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '활동 데이터 저장 실패' }, { status: 500 });
  }
}
