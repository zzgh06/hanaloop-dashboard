import { Activity, ActivityType, ActivityWithCO2e, EmissionFactor, MonthlyEmission, TypeEmission } from '@/types';

export function calculateCO2e(quantity: number, factor: number): number {
  return Math.round(quantity * factor * 100) / 100;
}

export function toActivitiesWithCO2e(
  activities: Activity[],
  factors: EmissionFactor[]
): ActivityWithCO2e[] {
  return activities.map((activity) => {
    const factor = factors.find(
      (f) => f.activityTypeId === activity.activityTypeId && f.validTo === null
    );
    const factorValue = factor?.factor ?? 0;
    return {
      ...activity,
      factor: factorValue,
      co2e: calculateCO2e(activity.quantity, factorValue),
    };
  });
}

export function aggregateByMonth(activities: ActivityWithCO2e[]): MonthlyEmission[] {
  const monthMap = new Map<string, MonthlyEmission>();

  for (const activity of activities) {
    const month = activity.date.slice(0, 7);
    if (!monthMap.has(month)) {
      monthMap.set(month, { month, electricity: 0, material: 0, transport: 0 });
    }
    const entry = monthMap.get(month)!;
    const type = activity.activityType ?? 'electricity';
    entry[type] = Math.round((entry[type] + activity.co2e) * 100) / 100;
  }

  return Array.from(monthMap.values()).sort((a, b) => a.month.localeCompare(b.month));
}

export function aggregateByType(activities: ActivityWithCO2e[]): TypeEmission[] {
  const typeMap = new Map<ActivityType, number>();

  for (const activity of activities) {
    const type = activity.activityType ?? 'electricity';
    typeMap.set(type, Math.round(((typeMap.get(type) ?? 0) + activity.co2e) * 100) / 100);
  }

  return Array.from(typeMap.entries()).map(([type, total]) => ({ type, total }));
}
