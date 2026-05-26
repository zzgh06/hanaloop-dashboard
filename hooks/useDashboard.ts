import { useMemo } from 'react';
import { aggregateByType } from '@/lib/pcf';
import { useActivities } from './useActivities';
import { ActivityType } from '@/types';

const TYPE_LABELS: Record<ActivityType, string> = {
  electricity: '전기',
  material: '원소재',
  transport: '운송',
};

export function useDashboard() {
  const { activitiesWithCO2e, isLoading, isError, refetch } = useActivities();

  const totalEmissions = useMemo(
    () => Math.round(activitiesWithCO2e.reduce((sum, a) => sum + a.co2e, 0) * 100) / 100,
    [activitiesWithCO2e]
  );

  const maxEmissionType = useMemo(() => {
    const typeData = aggregateByType(activitiesWithCO2e);
    if (typeData.length === 0) return { label: '-', percent: 0 };
    const max = typeData.reduce((a, b) => (a.total > b.total ? a : b));
    const total = typeData.reduce((sum, t) => sum + t.total, 0);
    const percent = total > 0 ? Math.round((max.total / total) * 100) : 0;
    return { label: TYPE_LABELS[max.type], percent };
  }, [activitiesWithCO2e]);

  const { currentMonthTotal, monthOverMonthChange, currentMonth } = useMemo(() => {
    if (activitiesWithCO2e.length === 0) {
      return { currentMonthTotal: 0, monthOverMonthChange: null, currentMonth: '-' };
    }

    const months = [...new Set(activitiesWithCO2e.map((a) => a.date.slice(0, 7)))].sort();
    const latest = months[months.length - 1];
    const prev = months[months.length - 2];

    const currentTotal = activitiesWithCO2e
      .filter((a) => a.date.startsWith(latest))
      .reduce((sum, a) => sum + a.co2e, 0);

    let change: number | null = null;
    if (prev) {
      const prevTotal = activitiesWithCO2e
        .filter((a) => a.date.startsWith(prev))
        .reduce((sum, a) => sum + a.co2e, 0);
      if (prevTotal > 0) {
        change = Math.round(((currentTotal - prevTotal) / prevTotal) * 100);
      }
    }

    return {
      currentMonthTotal: Math.round(currentTotal * 100) / 100,
      monthOverMonthChange: change,
      currentMonth: latest,
    };
  }, [activitiesWithCO2e]);

  const annualEmissions = useMemo(() => {
    if (activitiesWithCO2e.length === 0) return 0;
    const latestYear = currentMonth.slice(0, 4);
    return (
      Math.round(
        activitiesWithCO2e
          .filter((a) => a.date.startsWith(latestYear))
          .reduce((sum, a) => sum + a.co2e, 0) * 100
      ) / 100
    );
  }, [activitiesWithCO2e, currentMonth]);

  return {
    totalEmissions,
    maxEmissionType,
    currentMonthTotal,
    currentMonth,
    monthOverMonthChange,
    annualEmissions,
    isLoading,
    isError,
    refetch,
  };
}
