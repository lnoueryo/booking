import type { SystemComponentStatus } from '@/lib/types';

const statusConfig: Record<SystemComponentStatus, { label: string; dotClass: string; textClass: string }> = {
  healthy: { label: '正常', dotClass: 'bg-green-500', textClass: 'text-green-700' },
  degraded: { label: '低下', dotClass: 'bg-yellow-500 animate-pulse', textClass: 'text-yellow-700' },
  down: { label: '障害', dotClass: 'bg-red-500 animate-pulse', textClass: 'text-red-700' },
};

interface StatusIndicatorProps {
  label: string;
  status: SystemComponentStatus;
}

export function StatusIndicator({ label, status }: StatusIndicatorProps) {
  const config = statusConfig[status];
  return (
    <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <div className="flex items-center gap-2">
        <span className={`text-xs font-medium ${config.textClass}`}>{config.label}</span>
        <span className={`h-2.5 w-2.5 rounded-full ${config.dotClass}`} />
      </div>
    </div>
  );
}
