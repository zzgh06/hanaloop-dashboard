import { create } from 'zustand';
import { ActivityType } from '@/types';

interface DateRange {
  from: string;
  to: string;
}

interface FilterStore {
  selectedCompanyId: string | null;
  selectedType: ActivityType | null;
  dateRange: DateRange | null;
  setCompany: (id: string | null) => void;
  setType: (type: ActivityType | null) => void;
  setDateRange: (range: DateRange | null) => void;
  resetFilters: () => void;
}

export const useFilterStore = create<FilterStore>((set) => ({
  selectedCompanyId: null,
  selectedType: null,
  dateRange: null,

  setCompany: (id) => set({ selectedCompanyId: id }),
  setType: (type) => set({ selectedType: type }),
  setDateRange: (range) => set({ dateRange: range }),
  resetFilters: () => set({ selectedCompanyId: null, selectedType: null, dateRange: null }),
}));
