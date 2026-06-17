import { AppointmentStatus, STATUS_LABELS, STATUS_COLORS } from '@/types';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: AppointmentStatus;
  className?: string;
}

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium',
        STATUS_COLORS[status],
        className
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5"></span>
      {STATUS_LABELS[status]}
    </span>
  );
}
