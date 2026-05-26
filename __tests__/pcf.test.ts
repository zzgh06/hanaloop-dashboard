import { describe, expect, it } from 'vitest';
import { ActivityWithCO2e } from '@/types';
import { aggregateByMonth, aggregateByType, calculateCO2e } from '@/lib/pcf';

describe('calculateCO2e', () => {
  it('전기 배출량 계산', () => {
    expect(calculateCO2e(110, 0.456)).toBe(50.16);
  });

  it('원소재 배출량 계산', () => {
    expect(calculateCO2e(230, 2.3)).toBe(529);
  });

  it('운송 배출량 계산', () => {
    expect(calculateCO2e(41, 3.5)).toBe(143.5);
  });
});

const baseActivity = {
  description: '',
  unit: 'kWh',
  createdAt: '2025-01-01T00:00:00Z',
};

const mockActivities: ActivityWithCO2e[] = [
  { ...baseActivity, id: '1', date: '2025-01-15', activityTypeId: 1, activityType: 'electricity', quantity: 110, factor: 0.456, co2e: 50.16 },
  { ...baseActivity, id: '2', date: '2025-01-20', activityTypeId: 2, activityType: 'material', quantity: 230, unit: 'kg', factor: 2.3, co2e: 529 },
  { ...baseActivity, id: '3', date: '2025-02-10', activityTypeId: 3, activityType: 'transport', quantity: 41, unit: 'km', factor: 3.5, co2e: 143.5 },
  { ...baseActivity, id: '4', date: '2025-02-18', activityTypeId: 1, activityType: 'electricity', quantity: 95, factor: 0.456, co2e: 43.32 },
];

describe('aggregateByMonth', () => {
  it('월별 합계 계산', () => {
    const result = aggregateByMonth(mockActivities);

    expect(result).toHaveLength(2);

    const jan = result.find((r) => r.month === '2025-01');
    expect(jan).toBeDefined();
    expect(jan!.electricity).toBe(50.16);
    expect(jan!.material).toBe(529);
    expect(jan!.transport).toBe(0);

    const feb = result.find((r) => r.month === '2025-02');
    expect(feb).toBeDefined();
    expect(feb!.transport).toBe(143.5);
    expect(feb!.electricity).toBe(43.32);
  });

  it('오름차순 정렬', () => {
    const result = aggregateByMonth(mockActivities);
    expect(result[0].month).toBe('2025-01');
    expect(result[1].month).toBe('2025-02');
  });
});

describe('aggregateByType', () => {
  it('유형별 합계 계산', () => {
    const result = aggregateByType(mockActivities);

    const electricity = result.find((r) => r.type === 'electricity');
    const material = result.find((r) => r.type === 'material');
    const transport = result.find((r) => r.type === 'transport');

    expect(electricity?.total).toBe(93.48); // 50.16 + 43.32
    expect(material?.total).toBe(529);
    expect(transport?.total).toBe(143.5);
  });
});
