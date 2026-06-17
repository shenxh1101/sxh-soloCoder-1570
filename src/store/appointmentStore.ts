import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Appointment, AppointmentStatus, ServiceRecord, EvaluationRating } from '@/types';
import { getDefaultAppointments } from '@/utils/mockData';
import { generateId, calculateDuration, getTodayString } from '@/utils/date';

interface CreateAppointmentInput {
  customerId: string;
  applianceId: string;
  technicianId: string;
  appointmentDate: string;
  timeSlot: string;
  notes?: string | null;
}

interface AppointmentState {
  appointments: Appointment[];
  addAppointment: (data: CreateAppointmentInput) => Appointment;
  updateAppointment: (id: string, updates: Partial<Appointment>) => void;
  deleteAppointment: (id: string) => void;
  getAppointmentById: (id: string) => Appointment | undefined;
  getAppointmentsByDate: (date: string) => Appointment[];
  getTodayAppointments: () => Appointment[];
  getAppointmentsByCustomer: (customerId: string) => Appointment[];
  getCompletedAppointments: () => Appointment[];
  checkTimeSlotConflict: (technicianId: string, date: string, timeSlot: string, excludeId?: string) => boolean;
  updateStatus: (id: string, status: AppointmentStatus) => void;
  depart: (id: string) => void;
  startService: (id: string) => void;
  completeService: (id: string, evaluation?: { text: string; rating: EvaluationRating }) => void;
  addEvaluation: (id: string, text: string, rating: EvaluationRating) => void;
  getServiceRecord: (appointmentId: string) => ServiceRecord | undefined;
}

export const useAppointmentStore = create<AppointmentState>()(
  persist(
    (set, get) => ({
      appointments: getDefaultAppointments(),

      addAppointment: (data) => {
        const now = new Date().toISOString();
        const newAppointment: Appointment = {
          id: generateId(),
          ...data,
          status: 'pending',
          notes: data.notes || null,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          appointments: [...state.appointments, newAppointment],
        }));
        return newAppointment;
      },

      updateAppointment: (id, updates) => {
        const now = new Date().toISOString();
        set((state) => ({
          appointments: state.appointments.map((a) =>
            a.id === id ? { ...a, ...updates, updatedAt: now } : a
          ),
        }));
      },

      deleteAppointment: (id) =>
        set((state) => ({
          appointments: state.appointments.filter((a) => a.id !== id),
        })),

      getAppointmentById: (id) => get().appointments.find((a) => a.id === id),

      getAppointmentsByDate: (date) =>
        get().appointments.filter((a) => a.appointmentDate === date),

      getTodayAppointments: () => {
        const today = getTodayString();
        return get().appointments
          .filter((a) => a.appointmentDate === today)
          .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot));
      },

      getAppointmentsByCustomer: (customerId) =>
        get()
          .appointments.filter((a) => a.customerId === customerId)
          .sort((a, b) => b.appointmentDate.localeCompare(a.appointmentDate)),

      getCompletedAppointments: () =>
        get().appointments.filter((a) => a.status === 'completed'),

      checkTimeSlotConflict: (technicianId, date, timeSlot, excludeId) => {
        const existing = get().appointments.find(
          (a) =>
            a.technicianId === technicianId &&
            a.appointmentDate === date &&
            a.timeSlot === timeSlot &&
            a.status !== 'cancelled' &&
            a.id !== excludeId
        );
        return !!existing;
      },

      updateStatus: (id, status) => {
        const now = new Date().toISOString();
        set((state) => ({
          appointments: state.appointments.map((a) =>
            a.id === id ? { ...a, status, updatedAt: now } : a
          ),
        }));
      },

      depart: (id) => {
        const now = new Date().toISOString();
        set((state) => ({
          appointments: state.appointments.map((a) => {
            if (a.id !== id) return a;
            const serviceRecord: ServiceRecord = a.serviceRecord || {
              id: generateId(),
              appointmentId: id,
              departTime: null,
              startTime: null,
              endTime: null,
              durationMinutes: null,
              evaluationText: null,
              evaluationRating: null,
              actualPrice: null,
            };
            return {
              ...a,
              status: 'departed',
              updatedAt: now,
              serviceRecord: { ...serviceRecord, departTime: now },
            };
          }),
        }));
      },

      startService: (id) => {
        const now = new Date().toISOString();
        set((state) => ({
          appointments: state.appointments.map((a) => {
            if (a.id !== id) return a;
            const serviceRecord = a.serviceRecord!;
            return {
              ...a,
              status: 'in_progress',
              updatedAt: now,
              serviceRecord: { ...serviceRecord, startTime: now },
            };
          }),
        }));
      },

      completeService: (id, evaluation) => {
        const now = new Date().toISOString();
        set((state) => ({
          appointments: state.appointments.map((a) => {
            if (a.id !== id) return a;
            const serviceRecord = a.serviceRecord!;
            const duration = calculateDuration(serviceRecord.startTime, now);
            
            let actualPrice = 0;
            const applianceStore = (window as any).__applianceStore;
            if (applianceStore) {
              const appliance = applianceStore.getState().getApplianceById(a.applianceId);
              if (appliance) actualPrice = appliance.price;
            }

            return {
              ...a,
              status: 'completed',
              updatedAt: now,
              serviceRecord: {
                ...serviceRecord,
                endTime: now,
                durationMinutes: duration,
                actualPrice,
                evaluationText: evaluation?.text || null,
                evaluationRating: evaluation?.rating || null,
              },
            };
          }),
        }));
      },

      addEvaluation: (id, text, rating) => {
        const now = new Date().toISOString();
        set((state) => ({
          appointments: state.appointments.map((a) => {
            if (a.id !== id) return a;
            const serviceRecord = a.serviceRecord!;
            return {
              ...a,
              updatedAt: now,
              serviceRecord: {
                ...serviceRecord,
                evaluationText: text,
                evaluationRating: rating,
              },
            };
          }),
        }));
      },

      getServiceRecord: (appointmentId) => {
        const appointment = get().appointments.find((a) => a.id === appointmentId);
        return appointment?.serviceRecord;
      },
    }),
    {
      name: 'appointment-store',
    }
  )
);
