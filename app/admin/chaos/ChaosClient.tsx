'use client';

import { useState } from 'react';
import type { ChaosState, SystemStatus } from '@/lib/types';
import { toggleChaos } from '@/lib/api/system';
import { StatusIndicator } from '@/components/ui/StatusIndicator';

interface ChaosButton {
  key: keyof ChaosState;
  label: string;
  description: string;
  dangerLevel: 'low' | 'medium' | 'high';
}

const chaosButtons: ChaosButton[] = [
  { key: 'apiDelay', label: 'API遅延を発生させる', description: 'APIレスポンスを2〜5秒遅延させます', dangerLevel: 'low' },
  { key: 'apiError', label: 'APIエラーを発生させる', description: '全APIエンドポイントが500を返します', dangerLevel: 'high' },
  { key: 'dbError', label: 'DB接続エラーを発生させる', description: 'データベース接続を強制的に切断します', dangerLevel: 'high' },
  { key: 'redisError', label: 'Redis接続エラーを発生させる', description: 'Redisへの接続を強制的に切断します', dangerLevel: 'medium' },
  { key: 'reservationFailure', label: '予約処理を失敗させる', description: '全ての予約リクエストを失敗させます', dangerLevel: 'medium' },
  { key: 'inventoryConflict', label: '在庫競合を再現する', description: '複数の同時予約リクエストで在庫競合を起こします', dangerLevel: 'low' },
];

const dangerColors = {
  low: 'border-yellow-600 bg-yellow-950/30',
  medium: 'border-orange-600 bg-orange-950/30',
  high: 'border-red-600 bg-red-950/30',
};

const dangerBadge = {
  low: 'bg-yellow-900 text-yellow-300 text-xs px-2 py-0.5 rounded',
  medium: 'bg-orange-900 text-orange-300 text-xs px-2 py-0.5 rounded',
  high: 'bg-red-900 text-red-300 text-xs px-2 py-0.5 rounded',
};

export function ChaosClient({ initialState, initialSystemStatus }: { initialState: ChaosState; initialSystemStatus: SystemStatus }) {
  const [chaosState, setChaosState] = useState(initialState);
  const [systemStatus, setSystemStatus] = useState(initialSystemStatus);
  const [loadingKey, setLoadingKey] = useState<keyof ChaosState | null>(null);
  const [log, setLog] = useState<Array<{ time: string; message: string; type: 'on' | 'off' }>>([]);

  async function handleToggle(key: keyof ChaosState) {
    setLoadingKey(key);
    const next = !chaosState[key];
    const newState = await toggleChaos(key, next);
    setChaosState(newState);

    const btn = chaosButtons.find((b) => b.key === key)!;
    setLog((prev) => [
      { time: new Date().toLocaleTimeString('ja-JP'), message: `${btn.label} を${next ? '有効化' : '無効化'}しました`, type: next ? 'on' : 'off' },
      ...prev.slice(0, 19),
    ]);

    if (key === 'dbError') setSystemStatus((s) => ({ ...s, db: next ? 'down' : 'healthy' }));
    if (key === 'redisError') setSystemStatus((s) => ({ ...s, redis: next ? 'down' : 'healthy' }));
    if (key === 'apiError') setSystemStatus((s) => ({ ...s, api: next ? 'down' : 'healthy' }));
    if (key === 'apiDelay') setSystemStatus((s) => ({ ...s, api: next ? 'degraded' : 'healthy' }));

    setLoadingKey(null);
  }

  const anyActive = Object.values(chaosState).some(Boolean);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-100">障害・負荷テスト</h1>
          <p className="text-sm text-gray-400 mt-1">カオスエンジニアリング操作パネル</p>
        </div>
        {anyActive && (
          <div className="flex items-center gap-2 bg-red-900/40 border border-red-600 rounded-lg px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-sm text-red-300 font-medium">障害注入中</span>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {chaosButtons.map((btn) => {
          const active = chaosState[btn.key];
          const isLoading = loadingKey === btn.key;
          return (
            <div key={btn.key} className={`rounded-xl border p-5 flex flex-col gap-3 ${dangerColors[btn.dangerLevel]}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={dangerBadge[btn.dangerLevel]}>
                      {btn.dangerLevel === 'high' ? '危険' : btn.dangerLevel === 'medium' ? '注意' : '軽度'}
                    </span>
                    {active && <span className="text-xs bg-red-800 text-red-200 px-2 py-0.5 rounded">有効中</span>}
                  </div>
                  <p className="font-semibold text-gray-100">{btn.label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{btn.description}</p>
                </div>
                <button
                  onClick={() => handleToggle(btn.key)}
                  disabled={isLoading}
                  className={`shrink-0 relative inline-flex h-7 w-12 items-center rounded-full transition-colors cursor-pointer disabled:opacity-50 ${
                    active ? 'bg-red-600' : 'bg-gray-600'
                  }`}
                >
                  <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${active ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-xl border border-gray-700 p-5">
          <h2 className="font-semibold text-gray-100 mb-3">影響中のシステム状態</h2>
          <div className="grid grid-cols-2 gap-3">
            <StatusIndicator label="API" status={systemStatus.api} />
            <StatusIndicator label="DB" status={systemStatus.db} />
            <StatusIndicator label="Redis" status={systemStatus.redis} />
            <StatusIndicator label="Queue" status={systemStatus.queue} />
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl border border-gray-700 p-5">
          <h2 className="font-semibold text-gray-100 mb-3">操作ログ</h2>
          <div className="space-y-2 max-h-52 overflow-y-auto">
            {log.length === 0 ? (
              <p className="text-xs text-gray-500">まだ操作がありません</p>
            ) : (
              log.map((entry, i) => (
                <div key={i} className="flex gap-2 text-xs">
                  <span className="text-gray-500 shrink-0">{entry.time}</span>
                  <span className={entry.type === 'on' ? 'text-red-400' : 'text-green-400'}>{entry.message}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
