import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { fetchEmissionFactors } from '@/lib/api';

export function useEmissionFactors() {
  const query = useQuery({
    queryKey: ['emission-factors'],
    queryFn: fetchEmissionFactors,
  });

  const currentFactors = useMemo(
    () => (query.data ?? []).filter((f) => f.validTo === null),
    [query.data]
  );

  return { ...query, currentFactors };
}
