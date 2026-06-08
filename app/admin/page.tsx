import Link from 'next/link';
import { getAdminStats } from '@/lib/api/system';
import { getSystemStatus } from '@/lib/api/system';
import { StatsCard } from '@/components/admin/StatsCard';
import { StatusIndicator } from '@/components/ui/StatusIndicator';

const adminLinks = [
  { href: '/admin/events', label: 'イベント管理', desc: 'イベントの作成・編集・削除' },
  { href: '/admin/reservations', label: '予約管理', desc: '全予約の確認・絞り込み' },
  { href: '/admin/chaos', label: '障害・負荷テスト', desc: 'カオスエンジニアリング操作' },
  { href: '/admin/metrics', label: 'メトリクス', desc: 'リクエスト数・エラー率確認' },
];

export default async function AdminPage() {
  const [stats, status] = await Promise.all([getAdminStats(), getSystemStatus()]);

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-bold text-gray-100">ダッシュボード</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatsCard label="イベント数" value={stats.totalEvents} />
        <StatsCard label="総予約数" value={stats.totalReservations} />
        <StatsCard label="失敗予約数" value={stats.failedReservations} accent="red" />
        <StatsCard label="エラー率" value={`${stats.errorRate.toFixed(1)}%`} accent={stats.errorRate > 5 ? 'red' : 'green'} />
        <StatsCard label="平均レスポンス" value={`${stats.avgResponseTimeMs}ms`} accent={stats.avgResponseTimeMs > 300 ? 'yellow' : 'default'} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
          <h2 className="font-semibold text-gray-100 mb-4">システム状態</h2>
          <div className="grid grid-cols-2 gap-3">
            <StatusIndicator label="API" status={status.api} />
            <StatusIndicator label="DB" status={status.db} />
            <StatusIndicator label="Redis" status={status.redis} />
            <StatusIndicator label="Queue" status={status.queue} />
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
          <h2 className="font-semibold text-gray-100 mb-4">管理メニュー</h2>
          <div className="grid grid-cols-2 gap-3">
            {adminLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="p-4 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors group"
              >
                <p className="font-medium text-white text-sm group-hover:text-blue-400 transition-colors">{link.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{link.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
