import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../lib/generated/prisma/client';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  // 1. ActivityType
  await prisma.activityType.upsert({ where: { id: 1 }, update: {}, create: { id: 1, name: 'electricity', label: '전기' } });
  await prisma.activityType.upsert({ where: { id: 2 }, update: {}, create: { id: 2, name: 'material', label: '원소재' } });
  await prisma.activityType.upsert({ where: { id: 3 }, update: {}, create: { id: 3, name: 'transport', label: '운송' } });

  // 2. EmissionFactor
  await prisma.emissionFactor.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, activityTypeId: 1, description: '전력 배출계수 (한국 2024)', factor: 0.456, unit: 'kgCO2e/kWh', version: 3, validFrom: new Date('2024-01-01'), validTo: null },
  });
  await prisma.emissionFactor.upsert({
    where: { id: 2 },
    update: {},
    create: { id: 2, activityTypeId: 2, description: '원소재 배출계수 (평균)', factor: 2.3, unit: 'kgCO2e/kg', version: 2, validFrom: new Date('2024-01-01'), validTo: null },
  });
  await prisma.emissionFactor.upsert({
    where: { id: 3 },
    update: {},
    create: { id: 3, activityTypeId: 3, description: '운송 배출계수 (도로)', factor: 3.5, unit: 'kgCO2e/km', version: 2, validFrom: new Date('2024-01-01'), validTo: null },
  });
  await prisma.emissionFactor.upsert({
    where: { id: 4 },
    update: {},
    create: { id: 4, activityTypeId: 1, description: '전력 배출계수 (한국 2023)', factor: 0.459, unit: 'kgCO2e/kWh', version: 2, validFrom: new Date('2023-01-01'), validTo: new Date('2023-12-31') },
  });

  // 3. Company
  await prisma.company.upsert({
    where: { id: 'company-1' },
    update: {},
    create: { id: 'company-1', name: 'HanaLoop Korea', country: 'KR' },
  });
  await prisma.company.upsert({
    where: { id: 'company-2' },
    update: {},
    create: { id: 'company-2', name: 'HanaLoop Japan', country: 'JP' },
  });

  // 4. Activity
  const activities = [
    { id: 'act-1', date: new Date('2025-01-15'), activityTypeId: 1, description: '본사 전력 사용', quantity: 110, unit: 'kWh', createdAt: new Date('2025-01-15T09:00:00Z') },
    { id: 'act-2', date: new Date('2025-01-20'), activityTypeId: 2, description: '원자재 구매', quantity: 230, unit: 'kg', createdAt: new Date('2025-01-20T10:00:00Z') },
    { id: 'act-3', date: new Date('2025-01-25'), activityTypeId: 3, description: '물류 운송', quantity: 41, unit: 'km', createdAt: new Date('2025-01-25T11:00:00Z') },
    { id: 'act-4', date: new Date('2025-02-10'), activityTypeId: 1, description: '공장 전력 사용', quantity: 95, unit: 'kWh', createdAt: new Date('2025-02-10T09:00:00Z') },
    { id: 'act-5', date: new Date('2025-02-18'), activityTypeId: 2, description: '포장재 구매', quantity: 180, unit: 'kg', createdAt: new Date('2025-02-18T10:00:00Z') },
    { id: 'act-6', date: new Date('2025-03-05'), activityTypeId: 3, description: '원거리 운송', quantity: 67, unit: 'km', createdAt: new Date('2025-03-05T14:00:00Z') },
  ];
  for (const a of activities) {
    await prisma.activity.upsert({ where: { id: a.id }, update: {}, create: a });
  }

  // 5. Post
  await prisma.post.upsert({
    where: { id: 'post-1' },
    update: {},
    create: { id: 'post-1', title: '1월 배출량 검토', resourceUid: 'company-1', dateTime: '2025-01', content: '전기 사용량이 전월 대비 15% 증가. 절전 캠페인 필요.' },
  });
  await prisma.post.upsert({
    where: { id: 'post-2' },
    update: {},
    create: { id: 'post-2', title: '2월 배출량 메모', resourceUid: 'company-1', dateTime: '2025-02', content: '원소재 구매 감소로 배출량 개선.' },
  });

  console.log('시드 데이터 투입 완료');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
