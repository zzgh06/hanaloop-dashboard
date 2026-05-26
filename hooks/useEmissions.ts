import { useMemo } from 'react';
import { aggregateByMonth, aggregateByType } from '@/lib/pcf';
import { useFilterStore } from '@/store/filterStore';
import { useActivities } from './useActivities';

export function useEmissions() {
  const { activitiesWithCO2e, isLoading, isError } = useActivities();
  const { selectedCompanyId, selectedType, dateRange } = useFilterStore();

  const filtered = useMemo(() => {
    let result = activitiesWithCO2e;

    if (selectedType) {
      result = result.filter((a) => a.activityType === selectedType);
    }

    if (dateRange) {
      result = result.filter(
        (a) => a.date >= dateRange.from && a.date <= dateRange.to
      );
    }

    return result;
  }, [activitiesWithCO2e, selectedCompanyId, selectedType, dateRange]);

  const monthlyData = useMemo(() => aggregateByMonth(filtered), [filtered]);
  const typeData = useMemo(() => aggregateByType(filtered), [filtered]);

  return { filtered, monthlyData, typeData, isLoading, isError };
}
