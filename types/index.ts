export type ActivityType = 'electricity' | 'material' | 'transport';

// 과제 원본 타입
export type Company = {
  id: string;
  name: string;
  country: string;
  emissions: GhgEmission[];
};

export type GhgEmission = {
  yearMonth: string; // "2025-01"
  source: ActivityType; // electricity | material | transport
  emissions: number; // kgCO2e
};

export type Post = {
  id: string;
  title: string;
  resourceUid: string; // Company.id
  dateTime: string; // "2025-01"
  content: string;
};

// 확장 타입
export type Activity = {
  id: string;
  date: string;
  activityTypeId: number;
  activityType?: ActivityType;
  description: string;
  quantity: number;
  unit: string;
  createdAt: string;
};

export type EmissionFactor = {
  id: number;
  activityTypeId: number;
  description: string;
  factor: number;
  unit: string;
  version: number;
  validFrom: string;
  validTo: string | null; // null = 현재 유효
};

export type ActivityWithCO2e = Activity & {
  co2e: number; // 클라이언트에서 계산된 kgCO2e
  factor: number;
};

export type MonthlyEmission = {
  month: string; // "2025-01"
  electricity: number;
  material: number;
  transport: number;
};

export type TypeEmission = {
  type: ActivityType;
  total: number;
};

export type ToastMessage = {
  id: string;
  type: 'success' | 'error';
  message: string;
};
