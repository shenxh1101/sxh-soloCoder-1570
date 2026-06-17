export type AppointmentStatus = 'pending' | 'departed' | 'in_progress' | 'completed' | 'cancelled';

export type EvaluationRating = 'good' | 'neutral' | 'bad';

export interface Appliance {
  id: string;
  name: string;
  icon: string;
  price: number;
  unit: string;
  isActive: boolean;
}

export interface Technician {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  hireDate: string;
  isActive: boolean;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  district: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceRecord {
  id: string;
  appointmentId: string;
  departTime: string | null;
  startTime: string | null;
  endTime: string | null;
  durationMinutes: number | null;
  evaluationText: string | null;
  evaluationRating: EvaluationRating | null;
  actualPrice: number | null;
}

export interface Appointment {
  id: string;
  customerId: string;
  applianceId: string;
  technicianId: string;
  appointmentDate: string;
  timeSlot: string;
  status: AppointmentStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  serviceRecord?: ServiceRecord;
}

export interface AppointmentWithDetails extends Appointment {
  customer: Customer;
  appliance: Appliance;
  technician: Technician;
}

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  pending: '待出发',
  departed: '已出发',
  in_progress: '进行中',
  completed: '已完成',
  cancelled: '已取消',
};

export const STATUS_COLORS: Record<AppointmentStatus, string> = {
  pending: 'bg-amber-100 text-amber-700',
  departed: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-purple-100 text-purple-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-gray-100 text-gray-500',
};

export const EVALUATION_LABELS: Record<EvaluationRating, string> = {
  good: '好评',
  neutral: '中评',
  bad: '差评',
};

export const EVALUATION_COLORS: Record<EvaluationRating, string> = {
  good: 'text-green-600',
  neutral: 'text-amber-600',
  bad: 'text-red-600',
};

export const TIME_SLOTS = [
  '08:00-09:00',
  '09:00-10:00',
  '10:00-11:00',
  '11:00-12:00',
  '13:00-14:00',
  '14:00-15:00',
  '15:00-16:00',
  '16:00-17:00',
  '17:00-18:00',
];
