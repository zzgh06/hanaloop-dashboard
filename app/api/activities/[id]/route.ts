/**
 * @swagger
 * /api/activities/{id}:
 *   put:
 *     tags: [activities]
 *     summary: 활동 데이터 수정
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: 수정된 Activity
 *   delete:
 *     tags: [activities]
 *     summary: 활동 데이터 삭제
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: 삭제 성공
 */
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { Activity, ActivityType } from '@/types';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json() as Partial<{
      date: string;
      activityTypeId: number;
      description: string;
      quantity: number;
      unit: string;
    }>;

    const row = await prisma.activity.update({
      where: { id },
      data: {
        ...(body.date && { date: new Date(body.date) }),
        ...(body.activityTypeId && { activityTypeId: body.activityTypeId }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.quantity !== undefined && { quantity: body.quantity }),
        ...(body.unit && { unit: body.unit }),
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

    return NextResponse.json(activity);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '활동 데이터 수정 실패' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.activity.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '활동 데이터 삭제 실패' }, { status: 500 });
  }
}
