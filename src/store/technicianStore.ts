import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Technician } from '@/types';
import { getDefaultTechnicians } from '@/utils/mockData';
import { generateId, formatDate } from '@/utils/date';

interface TechnicianState {
  technicians: Technician[];
  addTechnician: (technician: Omit<Technician, 'id' | 'isActive' | 'avatar'>) => void;
  updateTechnician: (id: string, updates: Partial<Technician>) => void;
  deleteTechnician: (id: string) => void;
  getTechnicianById: (id: string) => Technician | undefined;
}

export const useTechnicianStore = create<TechnicianState>()(
  persist(
    (set, get) => ({
      technicians: getDefaultTechnicians(),
      addTechnician: (technician) =>
        set((state) => ({
          technicians: [
            ...state.technicians,
            { ...technician, id: generateId(), isActive: true, avatar: '👨‍🔧' },
          ],
        })),
      updateTechnician: (id, updates) =>
        set((state) => ({
          technicians: state.technicians.map((t) =>
            t.id === id ? { ...t, ...updates } : t
          ),
        })),
      deleteTechnician: (id) =>
        set((state) => ({
          technicians: state.technicians.filter((t) => t.id !== id),
        })),
      getTechnicianById: (id) => get().technicians.find((t) => t.id === id),
    }),
    {
      name: 'technician-store',
    }
  )
);
