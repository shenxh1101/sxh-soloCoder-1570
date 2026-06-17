import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Appliance } from '@/types';
import { getDefaultAppliances } from '@/utils/mockData';
import { generateId } from '@/utils/date';

interface ApplianceState {
  appliances: Appliance[];
  addAppliance: (appliance: Omit<Appliance, 'id' | 'isActive'>) => void;
  updateAppliance: (id: string, updates: Partial<Appliance>) => void;
  deleteAppliance: (id: string) => void;
  getApplianceById: (id: string) => Appliance | undefined;
}

export const useApplianceStore = create<ApplianceState>()(
  persist(
    (set, get) => ({
      appliances: getDefaultAppliances(),
      addAppliance: (appliance) =>
        set((state) => ({
          appliances: [...state.appliances, { ...appliance, id: generateId(), isActive: true }],
        })),
      updateAppliance: (id, updates) =>
        set((state) => ({
          appliances: state.appliances.map((a) =>
            a.id === id ? { ...a, ...updates } : a
          ),
        })),
      deleteAppliance: (id) =>
        set((state) => ({
          appliances: state.appliances.filter((a) => a.id !== id),
        })),
      getApplianceById: (id) => get().appliances.find((a) => a.id === id),
    }),
    {
      name: 'appliance-store',
    }
  )
);
