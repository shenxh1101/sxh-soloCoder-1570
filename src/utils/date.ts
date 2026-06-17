import { format, addDays, subMonths, startOfMonth } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function formatDate(date: string | Date, formatStr: string = 'yyyy-MM-dd'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, formatStr, { locale: zhCN });
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'yyyy-MM-dd HH:mm', { locale: zhCN });
}

export function formatDuration(minutes: number | null): string {
  if (!minutes) return '--';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}分钟`;
  if (mins === 0) return `${hours}小时`;
  return `${hours}小时${mins}分钟`;
}

export function getTodayString(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function calculateDuration(start: string | null, end: string | null): number | null {
  if (!start || !end) return null;
  const diff = new Date(end).getTime() - new Date(start).getTime();
  return Math.round(diff / 60000);
}

export function getMonthDates(year: number, month: number): Date[] {
  const dates: Date[] = [];
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startPadding = firstDay.getDay();
  
  for (let i = 0; i < startPadding; i++) {
    dates.push(new Date(year, month, -startPadding + i + 1));
  }
  
  for (let i = 1; i <= lastDay.getDate(); i++) {
    dates.push(new Date(year, month, i));
  }
  
  const remaining = 42 - dates.length;
  for (let i = 1; i <= remaining; i++) {
    dates.push(new Date(year, month + 1, i));
  }
  
  return dates;
}

export function extractDistrict(address: string): string {
  const match = address.match(/(.+?小区|.+?花园|.+?苑|.+?园|.+?公寓|.+?大厦|.+?楼)/);
  return match ? match[1] : address;
}

export function getPastMonths(count: number): string[] {
  const result: string[] = [];
  const today = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const date = subMonths(today, i);
    result.push(format(date, 'yyyy-MM'));
  }
  return result;
}
