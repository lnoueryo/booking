import type { ReservationStatus } from '@/lib/types';
import { Badge } from '@/components/ui/Badge';

const config: Record<ReservationStatus, { label: string; color: 'green' | 'gray' }> = {
  reserved: { label: '予約済み', color: 'green' },
  canceled: { label: 'キャンセル済み', color: 'gray' },
};

export function ReservationStatusBadge({ status }: { status: ReservationStatus }) {
  const { label, color } = config[status] ?? { label: status, color: 'gray' };
  return <Badge color={color}>{label}</Badge>;
}
