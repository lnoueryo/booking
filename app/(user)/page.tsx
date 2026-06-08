import Link from 'next/link';
import { getSystemStatus } from '@/lib/api/system';
import { StatusIndicator } from '@/components/ui/StatusIndicator';

export default async function TopPage() {
  const status = await getSystemStatus();

  return (
    <div className="flex flex-col gap-12">
      {/* Hero */}
      <section className="text-center py-16 px-4">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-xs font-medium px-3 py-1.5 rounded-full mb-4">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
          SRE学習用デモアプリ
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
          Book<span className="text-blue-600">SRE</span>
        </h1>
        <p className="text-lg text-gray-600 max-w-xl mx-auto mb-8 leading-relaxed">
          負荷・障害・監視・在庫競合・予約失敗などを<br className="hidden sm:block" />
          リアルに再現できるSRE学習用予約システム
        </p>
        <Link
          href="/events"
          className="inline-flex items-center gap-2 bg-blue-600 text-white font-semibold px-8 py-3.5 rounded-xl hover:bg-blue-700 transition-colors text-base"
        >
          イベントを探す
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </Link>
      </section>

      {/* Features */}
      <section className="grid sm:grid-cols-3 gap-4">
        {[
          {
            icon: (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            ),
            title: '負荷テスト',
            desc: 'APIレイテンシ増加やリクエスト集中を再現し、システムの限界を観察',
          },
          {
            icon: (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            ),
            title: '障害注入',
            desc: 'DB・Redis・API障害をワンクリックで発生させてインシデント対応を練習',
          },
          {
            icon: (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            ),
            title: 'メトリクス監視',
            desc: 'リクエスト数・エラー率・レスポンスタイムをリアルタイムで確認',
          },
        ].map((f) => (
          <div key={f.title} className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center">
              <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {f.icon}
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900">{f.title}</h3>
            <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* System Status */}
      <section className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">現在のシステム状態</h2>
          <Link href="/admin" className="text-xs text-blue-600 hover:underline">
            管理画面で詳細を見る →
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <StatusIndicator label="API" status={status.api} />
          <StatusIndicator label="DB" status={status.db} />
          <StatusIndicator label="Redis" status={status.redis} />
          <StatusIndicator label="Queue" status={status.queue} />
        </div>
      </section>
    </div>
  );
}
