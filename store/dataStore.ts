import { create } from 'zustand';

interface DataStore {
  invalidateKey: number;
  triggerInvalidate: () => void;
}

export const useDataStore = create<DataStore>((set) => ({
  invalidateKey: 0,
  triggerInvalidate: () => set((state) => ({ invalidateKey: state.invalidateKey + 1 })),
}));
