interface StatsCardProps {
  label: string;
  value: string | number;
  sub?: string;
  accent?: 'default' | 'red' | 'green' | 'yellow';
}

const accentClass: Record<string, string> = {
  default: 'text-gray-900',
  red: 'text-red-600',
  green: 'text-green-600',
  yellow: 'text-yellow-600',
};

export function StatsCard({ label, value, sub, accent = 'default' }: StatsCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-1">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</p>
      <p className={`text-3xl font-bold ${accentClass[accent]}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400">{sub}</p>}
    </div>
  );
}
