import { Activity, ActivityType, Company, EmissionFactor, GhgEmission, Post } from '@/types';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const randomDelay = () => delay(Math.random() * 600 + 200);
const shouldFail = () => Math.random() < 0.15;

const activityTypeMap: Record<number, ActivityType> = {
  1: 'electricity',
  2: 'material',
  3: 'transport',
};

const mockEmissions: GhgEmission[] = [
  { yearMonth: '2025-01', source: 'electricity', emissions: 50.16 },
  { yearMonth: '2025-01', source: 'material', emissions: 529 },
  { yearMonth: '2025-01', source: 'transport', emissions: 143.5 },
  { yearMonth: '2025-02', source: 'electricity', emissions: 43.32 },
  { yearMonth: '2025-02', source: 'material', emissions: 414 },
  { yearMonth: '2025-03', source: 'transport', emissions: 234.5 },
];

let mockActivities: Activity[] = [
  { id: 'act-1', date: '2025-01-15', activityTypeId: 1, activityType: 'electricity', description: '본사 전력 사용', quantity: 110, unit: 'kWh', createdAt: '2025-01-15T09:00:00Z' },
  { id: 'act-2', date: '2025-01-20', activityTypeId: 2, activityType: 'material', description: '원자재 구매', quantity: 230, unit: 'kg', createdAt: '2025-01-20T10:00:00Z' },
  { id: 'act-3', date: '2025-01-25', activityTypeId: 3, activityType: 'transport', description: '물류 운송', quantity: 41, unit: 'km', createdAt: '2025-01-25T11:00:00Z' },
  { id: 'act-4', date: '2025-02-10', activityTypeId: 1, activityType: 'electricity', description: '공장 전력 사용', quantity: 95, unit: 'kWh', createdAt: '2025-02-10T09:00:00Z' },
  { id: 'act-5', date: '2025-02-18', activityTypeId: 2, activityType: 'material', description: '포장재 구매', quantity: 180, unit: 'kg', createdAt: '2025-02-18T10:00:00Z' },
  { id: 'act-6', date: '2025-03-05', activityTypeId: 3, activityType: 'transport', description: '원거리 운송', quantity: 67, unit: 'km', createdAt: '2025-03-05T14:00:00Z' },
];

const mockEmissionFactors: EmissionFactor[] = [
  { id: 1, activityTypeId: 1, description: '전력 배출계수 (한국 2024)', factor: 0.456, unit: 'kgCO2e/kWh', version: 3, validFrom: '2024-01-01', validTo: null },
  { id: 2, activityTypeId: 2, description: '원소재 배출계수 (평균)', factor: 2.3, unit: 'kgCO2e/kg', version: 2, validFrom: '2024-01-01', validTo: null },
  { id: 3, activityTypeId: 3, description: '운송 배출계수 (도로)', factor: 3.5, unit: 'kgCO2e/km', version: 2, validFrom: '2024-01-01', validTo: null },
  { id: 4, activityTypeId: 1, description: '전력 배출계수 (한국 2023)', factor: 0.459, unit: 'kgCO2e/kWh', version: 2, validFrom: '2023-01-01', validTo: '2023-12-31' },
];

const mockCompanies: Company[] = [
  { id: 'company-1', name: 'HanaLoop Korea', country: 'KR', emissions: mockEmissions },
  { id: 'company-2', name: 'HanaLoop Japan', country: 'JP', emissions: [] },
];

let mockPosts: Post[] = [
  { id: 'post-1', title: '1월 배출량 검토', resourceUid: 'company-1', dateTime: '2025-01', content: '전기 사용량이 전월 대비 15% 증가. 절전 캠페인 필요.' },
  { id: 'post-2', title: '2월 배출량 메모', resourceUid: 'company-1', dateTime: '2025-02', content: '원소재 구매 감소로 배출량 개선.' },
];

export async function fetchActivities(): Promise<Activity[]> {
  await randomDelay();
  return [...mockActivities];
}

export async function createActivity(
  data: Omit<Activity, 'id' | 'createdAt' | 'activityType'>
): Promise<Activity> {
  await randomDelay();
  if (shouldFail()) throw new Error('활동 데이터 저장에 실패했습니다.');
  const newActivity: Activity = {
    ...data,
    id: crypto.randomUUID(),
    activityType: activityTypeMap[data.activityTypeId],
    createdAt: new Date().toISOString(),
  };
  mockActivities = [...mockActivities, newActivity];
  return newActivity;
}

export async function updateActivity(
  id: string,
  data: Partial<Omit<Activity, 'id' | 'createdAt'>>
): Promise<Activity> {
  await randomDelay();
  if (shouldFail()) throw new Error('활동 데이터 수정에 실패했습니다.');
  const index = mockActivities.findIndex((a) => a.id === id);
  if (index === -1) throw new Error('활동 데이터를 찾을 수 없습니다.');
  const updated: Activity = {
    ...mockActivities[index],
    ...data,
    activityType: data.activityTypeId
      ? activityTypeMap[data.activityTypeId]
      : mockActivities[index].activityType,
  };
  mockActivities = mockActivities.map((a) => (a.id === id ? updated : a));
  return updated;
}

export async function deleteActivity(id: string): Promise<void> {
  await randomDelay();
  if (shouldFail()) throw new Error('활동 데이터 삭제에 실패했습니다.');
  mockActivities = mockActivities.filter((a) => a.id !== id);
}

export async function fetchEmissionFactors(): Promise<EmissionFactor[]> {
  await randomDelay();
  return [...mockEmissionFactors];
}

export async function fetchCompanies(): Promise<Company[]> {
  await randomDelay();
  return [...mockCompanies];
}

export async function fetchPosts(companyId?: string): Promise<Post[]> {
  await randomDelay();
  if (companyId) return mockPosts.filter((p) => p.resourceUid === companyId);
  return [...mockPosts];
}

export async function createPost(data: Omit<Post, 'id'>): Promise<Post> {
  await randomDelay();
  if (shouldFail()) throw new Error('노트 저장에 실패했습니다.');
  const newPost: Post = { ...data, id: crypto.randomUUID() };
  mockPosts = [...mockPosts, newPost];
  return newPost;
}

export async function updatePost(id: string, data: Partial<Omit<Post, 'id'>>): Promise<Post> {
  await randomDelay();
  if (shouldFail()) throw new Error('노트 수정에 실패했습니다.');
  const index = mockPosts.findIndex((p) => p.id === id);
  if (index === -1) throw new Error('노트를 찾을 수 없습니다.');
  const updated: Post = { ...mockPosts[index], ...data };
  mockPosts = mockPosts.map((p) => (p.id === id ? updated : p));
  return updated;
}
