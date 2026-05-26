/**
 * @swagger
 * /api/import:
 *   post:
 *     tags: [import]
 *     summary: Excel 파일로 활동 데이터 일괄 임포트
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: 삽입 결과 (inserted 카운트, errors 배열)
 */
import { NextRequest, NextResponse } from 'next/server';
import * as xlsx from 'xlsx';
import { prisma } from '@/lib/db';

type ImportRow = {
  date: string;
  activityTypeId: number;
  description: string;
  quantity: number;
  unit: string;
};

const VALID_ACTIVITY_TYPE_IDS = [1, 2, 3];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function validateRow(row: Partial<ImportRow>, index: number): string | null {
  if (!row.date || !DATE_REGEX.test(String(row.date))) {
    return `행 ${index + 1}: date 형식이 올바르지 않습니다 (YYYY-MM-DD 필요)`;
  }
  const typeId = Number(row.activityTypeId);
  if (!VALID_ACTIVITY_TYPE_IDS.includes(typeId)) {
    return `행 ${index + 1}: activityTypeId는 1, 2, 3 중 하나여야 합니다`;
  }
  const qty = Number(row.quantity);
  if (!qty || qty <= 0) {
    return `행 ${index + 1}: quantity는 0보다 커야 합니다`;
  }
  if (!row.unit) {
    return `행 ${index + 1}: unit 값이 없습니다`;
  }
  return null;
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: '파일이 없습니다' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = xlsx.read(buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = xlsx.utils.sheet_to_json<Partial<ImportRow>>(sheet);

    const errors: string[] = [];
    const validRows: ImportRow[] = [];

    for (let i = 0; i < rows.length; i++) {
      const error = validateRow(rows[i], i);
      if (error) {
        errors.push(error);
      } else {
        validRows.push({
          date: String(rows[i].date),
          activityTypeId: Number(rows[i].activityTypeId),
          description: String(rows[i].description ?? ''),
          quantity: Number(rows[i].quantity),
          unit: String(rows[i].unit),
        });
      }
    }

    if (validRows.length > 0) {
      await prisma.activity.createMany({
        data: validRows.map((row) => ({
          date: new Date(row.date),
          activityTypeId: row.activityTypeId,
          description: row.description,
          quantity: row.quantity,
          unit: row.unit,
        })),
      });
    }

    return NextResponse.json({ inserted: validRows.length, errors });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Excel 임포트 실패' }, { status: 500 });
  }
}
