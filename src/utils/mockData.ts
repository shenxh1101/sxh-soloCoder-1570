import { Appliance, Customer, Technician, Appointment, ServiceRecord } from '@/types';
import { generateId } from './date';
import { addDays, format, subMonths, subDays } from 'date-fns';

export function getDefaultAppliances(): Appliance[] {
  return [
    { id: 'app-1', name: '油烟机', icon: 'vent', price: 158, unit: '台', isActive: true },
    { id: 'app-2', name: '空调', icon: 'wind', price: 128, unit: '台', isActive: true },
    { id: 'app-3', name: '洗衣机', icon: 'washing', price: 98, unit: '台', isActive: true },
    { id: 'app-4', name: '冰箱', icon: 'fridge', price: 118, unit: '台', isActive: true },
  ];
}

export function getDefaultTechnicians(): Technician[] {
  return [
    { id: 'tech-1', name: '张师傅', phone: '13800138001', avatar: '👨‍🔧', hireDate: '2023-03-15', isActive: true },
    { id: 'tech-2', name: '李师傅', phone: '13800138002', avatar: '👨‍🔧', hireDate: '2023-06-20', isActive: true },
  ];
}

export function getDefaultCustomers(): Customer[] {
  const now = new Date();
  return [
    { id: 'cust-1', name: '王女士', phone: '13900139001', address: '阳光花园小区3栋201室', district: '阳光花园', createdAt: format(subMonths(now, 6), "yyyy-MM-dd'T'HH:mm:ss"), updatedAt: format(subDays(now, 3), "yyyy-MM-dd'T'HH:mm:ss") },
    { id: 'cust-2', name: '李先生', phone: '13900139002', address: '翠苑小区5栋302室', district: '翠苑小区', createdAt: format(subMonths(now, 8), "yyyy-MM-dd'T'HH:mm:ss"), updatedAt: format(subDays(now, 7), "yyyy-MM-dd'T'HH:mm:ss") },
    { id: 'cust-3', name: '张阿姨', phone: '13900139003', address: '金色家园1栋1单元501', district: '金色家园', createdAt: format(subMonths(now, 4), "yyyy-MM-dd'T'HH:mm:ss"), updatedAt: format(subDays(now, 1), "yyyy-MM-dd'T'HH:mm:ss") },
    { id: 'cust-4', name: '刘先生', phone: '13900139004', address: '幸福里小区8栋1203室', district: '幸福里小区', createdAt: format(subMonths(now, 10), "yyyy-MM-dd'T'HH:mm:ss"), updatedAt: format(subDays(now, 14), "yyyy-MM-dd'T'HH:mm:ss") },
    { id: 'cust-5', name: '陈女士', phone: '13900139005', address: '阳光花园小区7栋805室', district: '阳光花园', createdAt: format(subMonths(now, 2), "yyyy-MM-dd'T'HH:mm:ss"), updatedAt: format(subDays(now, 5), "yyyy-MM-dd'T'HH:mm:ss") },
    { id: 'cust-6', name: '赵先生', phone: '13900139006', address: '翠湖花园2期15栋602', district: '翠湖花园', createdAt: format(subMonths(now, 5), "yyyy-MM-dd'T'HH:mm:ss"), updatedAt: format(subDays(now, 10), "yyyy-MM-dd'T'HH:mm:ss") },
    { id: 'cust-7', name: '孙阿姨', phone: '13900139007', address: '金色家园6栋2单元302', district: '金色家园', createdAt: format(subMonths(now, 3), "yyyy-MM-dd'T'HH:mm:ss"), updatedAt: format(subDays(now, 2), "yyyy-MM-dd'T'HH:mm:ss") },
    { id: 'cust-8', name: '周先生', phone: '13900139008', address: '康居苑小区10栋401室', district: '康居苑小区', createdAt: format(subMonths(now, 7), "yyyy-MM-dd'T'HH:mm:ss"), updatedAt: format(subDays(now, 20), "yyyy-MM-dd'T'HH:mm:ss") },
  ];
}

export function getDefaultAppointments(): Appointment[] {
  const now = new Date();
  const today = format(now, 'yyyy-MM-dd');
  const tomorrow = format(addDays(now, 1), 'yyyy-MM-dd');
  const yesterday = format(subDays(now, 1), 'yyyy-MM-dd');
  const dayBefore = format(subDays(now, 2), 'yyyy-MM-dd');

  const appointments: Appointment[] = [];
  
  const serviceRecords: Record<string, ServiceRecord> = {};

  const appointment1Id = generateId();
  appointments.push({
    id: appointment1Id,
    customerId: 'cust-1',
    applianceId: 'app-1',
    technicianId: 'tech-1',
    appointmentDate: today,
    timeSlot: '09:00-10:00',
    status: 'pending',
    notes: '客户说油烟机比较脏，需要深度清洗',
    createdAt: format(subDays(now, 1), "yyyy-MM-dd'T'HH:mm:ss"),
    updatedAt: format(subDays(now, 1), "yyyy-MM-dd'T'HH:mm:ss"),
  });

  const appointment2Id = generateId();
  appointments.push({
    id: appointment2Id,
    customerId: 'cust-2',
    applianceId: 'app-2',
    technicianId: 'tech-2',
    appointmentDate: today,
    timeSlot: '10:00-11:00',
    status: 'pending',
    notes: '两台挂机空调',
    createdAt: format(subDays(now, 2), "yyyy-MM-dd'T'HH:mm:ss"),
    updatedAt: format(subDays(now, 2), "yyyy-MM-dd'T'HH:mm:ss"),
  });

  const appointment3Id = generateId();
  appointments.push({
    id: appointment3Id,
    customerId: 'cust-3',
    applianceId: 'app-3',
    technicianId: 'tech-1',
    appointmentDate: today,
    timeSlot: '14:00-15:00',
    status: 'pending',
    notes: null,
    createdAt: format(subDays(now, 1), "yyyy-MM-dd'T'HH:mm:ss"),
    updatedAt: format(subDays(now, 1), "yyyy-MM-dd'T'HH:mm:ss"),
  });

  const appointment4Id = generateId();
  appointments.push({
    id: appointment4Id,
    customerId: 'cust-4',
    applianceId: 'app-4',
    technicianId: 'tech-2',
    appointmentDate: tomorrow,
    timeSlot: '09:00-10:00',
    status: 'pending',
    notes: '双开门冰箱',
    createdAt: format(now, "yyyy-MM-dd'T'HH:mm:ss"),
    updatedAt: format(now, "yyyy-MM-dd'T'HH:mm:ss"),
  });

  const appointment5Id = generateId();
  const sr5Id = generateId();
  serviceRecords[appointment5Id] = {
    id: sr5Id,
    appointmentId: appointment5Id,
    departTime: format(subDays(new Date(yesterday + 'T08:30:00'), 0), "yyyy-MM-dd'T'HH:mm:ss"),
    startTime: format(subDays(new Date(yesterday + 'T09:15:00'), 0), "yyyy-MM-dd'T'HH:mm:ss"),
    endTime: format(subDays(new Date(yesterday + 'T10:45:00'), 0), "yyyy-MM-dd'T'HH:mm:ss"),
    durationMinutes: 90,
    evaluationText: '洗得很干净，师傅很专业',
    evaluationRating: 'good',
    actualPrice: 158,
  };
  appointments.push({
    id: appointment5Id,
    customerId: 'cust-5',
    applianceId: 'app-1',
    technicianId: 'tech-1',
    appointmentDate: yesterday,
    timeSlot: '09:00-10:00',
    status: 'completed',
    notes: null,
    createdAt: format(subDays(now, 3), "yyyy-MM-dd'T'HH:mm:ss"),
    updatedAt: format(subDays(now, 1), "yyyy-MM-dd'T'HH:mm:ss"),
    serviceRecord: serviceRecords[appointment5Id],
  });

  const appointment6Id = generateId();
  const sr6Id = generateId();
  serviceRecords[appointment6Id] = {
    id: sr6Id,
    appointmentId: appointment6Id,
    departTime: format(subDays(new Date(yesterday + 'T13:00:00'), 0), "yyyy-MM-dd'T'HH:mm:ss"),
    startTime: format(subDays(new Date(yesterday + 'T14:20:00'), 0), "yyyy-MM-dd'T'HH:mm:ss"),
    endTime: format(subDays(new Date(yesterday + 'T15:50:00'), 0), "yyyy-MM-dd'T'HH:mm:ss"),
    durationMinutes: 90,
    evaluationText: '师傅态度很好，清洗得也不错',
    evaluationRating: 'good',
    actualPrice: 128,
  };
  appointments.push({
    id: appointment6Id,
    customerId: 'cust-6',
    applianceId: 'app-2',
    technicianId: 'tech-2',
    appointmentDate: yesterday,
    timeSlot: '14:00-15:00',
    status: 'completed',
    notes: '三台空调',
    createdAt: format(subDays(now, 4), "yyyy-MM-dd'T'HH:mm:ss"),
    updatedAt: format(subDays(now, 1), "yyyy-MM-dd'T'HH:mm:ss"),
    serviceRecord: serviceRecords[appointment6Id],
  });

  const appointment7Id = generateId();
  const sr7Id = generateId();
  serviceRecords[appointment7Id] = {
    id: sr7Id,
    appointmentId: appointment7Id,
    departTime: format(subDays(new Date(dayBefore + 'T08:00:00'), 0), "yyyy-MM-dd'T'HH:mm:ss"),
    startTime: format(subDays(new Date(dayBefore + 'T09:30:00'), 0), "yyyy-MM-dd'T'HH:mm:ss"),
    endTime: format(subDays(new Date(dayBefore + 'T10:30:00'), 0), "yyyy-MM-dd'T'HH:mm:ss"),
    durationMinutes: 60,
    evaluationText: '一般般吧',
    evaluationRating: 'neutral',
    actualPrice: 98,
  };
  appointments.push({
    id: appointment7Id,
    customerId: 'cust-7',
    applianceId: 'app-3',
    technicianId: 'tech-1',
    appointmentDate: dayBefore,
    timeSlot: '09:00-10:00',
    status: 'completed',
    notes: '滚筒洗衣机',
    createdAt: format(subDays(now, 5), "yyyy-MM-dd'T'HH:mm:ss"),
    updatedAt: format(subDays(now, 2), "yyyy-MM-dd'T'HH:mm:ss"),
    serviceRecord: serviceRecords[appointment7Id],
  });

  const appointment8Id = generateId();
  const sr8Id = generateId();
  serviceRecords[appointment8Id] = {
    id: sr8Id,
    appointmentId: appointment8Id,
    departTime: format(subDays(new Date(dayBefore + 'T13:30:00'), 0), "yyyy-MM-dd'T'HH:mm:ss"),
    startTime: format(subDays(new Date(dayBefore + 'T14:30:00'), 0), "yyyy-MM-dd'T'HH:mm:ss"),
    endTime: format(subDays(new Date(dayBefore + 'T16:00:00'), 0), "yyyy-MM-dd'T'HH:mm:ss"),
    durationMinutes: 90,
    evaluationText: '非常满意，下次还找你们',
    evaluationRating: 'good',
    actualPrice: 118,
  };
  appointments.push({
    id: appointment8Id,
    customerId: 'cust-8',
    applianceId: 'app-4',
    technicianId: 'tech-2',
    appointmentDate: dayBefore,
    timeSlot: '14:00-15:00',
    status: 'completed',
    notes: null,
    createdAt: format(subDays(now, 6), "yyyy-MM-dd'T'HH:mm:ss"),
    updatedAt: format(subDays(now, 2), "yyyy-MM-dd'T'HH:mm:ss"),
    serviceRecord: serviceRecords[appointment8Id],
  });

  for (let i = 0; i < 15; i++) {
    const daysAgo = 5 + i;
    const date = format(subDays(now, daysAgo), 'yyyy-MM-dd');
    const custIndex = i % 8;
    const appIndex = i % 4;
    const techIndex = i % 2;
    const slotIndex = i % 7;
    const slots = ['08:00-09:00', '09:00-10:00', '10:00-11:00', '11:00-12:00', '14:00-15:00', '15:00-16:00', '16:00-17:00'];
    
    const apptId = generateId();
    const srId = generateId();
    const isGood = Math.random() > 0.15;
    
    serviceRecords[apptId] = {
      id: srId,
      appointmentId: apptId,
      departTime: format(subDays(new Date(date + 'T' + slots[slotIndex].split('-')[0] + ':00'), 0), "yyyy-MM-dd'T'HH:mm:ss"),
      startTime: format(subDays(new Date(date + 'T' + slots[slotIndex].split('-')[0] + ':15'), 0), "yyyy-MM-dd'T'HH:mm:ss"),
      endTime: format(subDays(new Date(date + 'T' + slots[slotIndex].split('-')[1] + ':00'), 0), "yyyy-MM-dd'T'HH:mm:ss"),
      durationMinutes: 45 + Math.floor(Math.random() * 60),
      evaluationText: isGood ? (Math.random() > 0.5 ? '洗得很干净，师傅很专业' : '服务态度好，下次还来') : '一般般',
      evaluationRating: isGood ? 'good' : 'neutral',
      actualPrice: [158, 128, 98, 118][appIndex],
    };
    
    appointments.push({
      id: apptId,
      customerId: `cust-${custIndex + 1}`,
      applianceId: `app-${appIndex + 1}`,
      technicianId: `tech-${techIndex + 1}`,
      appointmentDate: date,
      timeSlot: slots[slotIndex],
      status: 'completed',
      notes: null,
      createdAt: format(subDays(now, daysAgo + 1), "yyyy-MM-dd'T'HH:mm:ss"),
      updatedAt: format(subDays(now, daysAgo), "yyyy-MM-dd'T'HH:mm:ss"),
      serviceRecord: serviceRecords[apptId],
    });
  }

  return appointments;
}
