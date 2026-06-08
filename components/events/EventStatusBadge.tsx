import type { EventStatus } from '@/lib/types';
import { Badge } from '@/components/ui/Badge';

const statusConfig: Record<EventStatus, { label: string; color: 'blue' | 'green' | 'red' | 'gray' }> = {
  before_open: { label: '予約受付前', color: 'blue' },
  open: { label: '受付中', color: 'green' },
  full: { label: '満席', color: 'red' },
  closed: { label: '終了', color: 'gray' },
};

export function EventStatusBadge({ status }: { status: EventStatus }) {
  const { label, color } = statusConfig[status] ?? { label: status, color: 'gray' };
  return <Badge color={color}>{label}</Badge>;
}
