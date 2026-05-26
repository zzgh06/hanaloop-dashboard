import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { fetchActivities } from '@/lib/api';
import { toActivitiesWithCO2e } from '@/lib/pcf';
import { useEmissionFactors } from './useEmissionFactors';

export function useActivities() {
  const activitiesQuery = useQuery({
    queryKey: ['activities'],
    queryFn: fetchActivities,
  });

  const { currentFactors } = useEmissionFactors();

  const activitiesWithCO2e = useMemo(
    () => toActivitiesWithCO2e(activitiesQuery.data ?? [], currentFactors),
    [activitiesQuery.data, currentFactors]
  );

  return {
    ...activitiesQuery,
    activitiesWithCO2e,
  };
}
