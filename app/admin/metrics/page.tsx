import { getMetrics } from '@/lib/api/system';
import { StatsCard } from '@/components/admin/StatsCard';

function MetricBar({ label, value, max, color = 'blue' }: { label: string; value: number; max: number; color?: string }) {
  const pct = Math.min(100, (value / max) * 100);
  const barClass = color === 'red' ? 'bg-red-500' : color === 'green' ? 'bg-green-500' : 'bg-blue-500';
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm">
        <span className="text-gray-300">{label}</span>
        <span className="font-mono font-medium text-white">{value.toLocaleString()}</span>
      </div>
      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${barClass}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default async function AdminMetricsPage() {
  const m = await getMetrics();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-100">メトリクス</h1>
        <p className="text-sm text-gray-400 mt-1">SRE学習用の簡易メトリクスダッシュボード</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard label="総リクエスト数" value={m.requestCount.toLocaleString()} />
        <StatsCard label="成功数" value={m.successCount.toLocaleString()} accent="green" />
        <StatsCard label="失敗数" value={m.failureCount.toLocaleString()} accent="red" />
        <StatsCard label="エラー率" value={`${m.errorRate.toFixed(2)}%`} accent={m.errorRate > 5 ? 'red' : 'green'} />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard label="平均レスポンスタイム" value={`${m.avgResponseTimeMs}ms`} accent={m.avgResponseTimeMs > 300 ? 'yellow' : 'default'} />
        <StatsCard label="P95レスポンスタイム" value={`${m.p95ResponseTimeMs}ms`} accent={m.p95ResponseTimeMs > 500 ? 'red' : 'default'} />
        <StatsCard label="予約成功数" value={m.reservationSuccessCount.toLocaleString()} accent="green" />
        <StatsCard label="予約失敗数" value={m.reservationFailureCount.toLocaleString()} accent="red" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
          <h2 className="font-semibold text-gray-100 mb-5">リクエスト内訳</h2>
          <div className="space-y-4">
            <MetricBar label="総リクエスト数" value={m.requestCount} max={m.requestCount} />
            <MetricBar label="成功" value={m.successCount} max={m.requestCount} color="green" />
            <MetricBar label="失敗" value={m.failureCount} max={m.requestCount} color="red" />
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
          <h2 className="font-semibold text-gray-100 mb-5">予約処理内訳</h2>
          <div className="space-y-4">
            <MetricBar label="予約成功" value={m.reservationSuccessCount} max={m.reservationSuccessCount + m.reservationFailureCount} color="green" />
            <MetricBar label="予約失敗" value={m.reservationFailureCount} max={m.reservationSuccessCount + m.reservationFailureCount} color="red" />
          </div>
          <div className="mt-6 p-4 bg-gray-700/50 rounded-lg">
            <p className="text-xs text-gray-400 mb-1">予約成功率</p>
            <p className="text-2xl font-bold text-green-400">
              {((m.reservationSuccessCount / (m.reservationSuccessCount + m.reservationFailureCount)) * 100).toFixed(1)}%
            </p>
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 lg:col-span-2">
          <h2 className="font-semibold text-gray-100 mb-5">レスポンスタイム分布（模擬）</h2>
          <div className="flex items-end gap-1 h-24">
            {[12, 28, 45, 67, 89, 76, 54, 43, 38, 29, 22, 15, 10, 7, 4, 3, 2, 2, 1, 1].map((v, i) => (
              <div
                key={i}
                className="flex-1 bg-blue-600 rounded-t opacity-80 hover:opacity-100 transition-opacity"
                style={{ height: `${(v / 89) * 100}%` }}
                title={`${i * 50}〜${(i + 1) * 50}ms: ${v}%`}
              />
            ))}
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>0ms</span>
            <span>avg {m.avgResponseTimeMs}ms</span>
            <span>p95 {m.p95ResponseTimeMs}ms</span>
            <span>1000ms+</span>
          </div>
        </div>
      </div>
    </div>
  );
}
