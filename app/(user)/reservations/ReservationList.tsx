'use client';

import { useState } from 'react';
import type { Reservation } from '@/lib/types';
import { ReservationStatusBadge } from '@/components/reservations/ReservationStatusBadge';
import { Modal } from '@/components/ui/Modal';
import { cancelReservation } from '@/lib/api/reservations';

export function ReservationList({ initialReservations }: { initialReservations: Reservation[] }) {
  const [reservations, setReservations] = useState(initialReservations);
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  async function handleCancel() {
    if (!cancelTargetId) return;
    setCancelling(true);
    await cancelReservation(cancelTargetId);
    setReservations((prev) =>
      prev.map((r) => (r.id === cancelTargetId ? { ...r, status: 'canceled' as const } : r))
    );
    setCancelling(false);
    setCancelTargetId(null);
  }

  if (reservations.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p>予約履歴がありません</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3">
        {reservations.map((r) => (
          <div key={r.id} className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono text-gray-400">{r.reservationNumber}</span>
                <ReservationStatusBadge status={r.status} />
              </div>
              <p className="font-semibold text-gray-900 mt-1 truncate">{r.event.title}</p>
              <p className="text-xs text-gray-500 mt-0.5">
                {new Date(r.createdAt).toLocaleString('ja-JP')}
              </p>
            </div>
            {r.status === 'reserved' && (
              <button
                onClick={() => setCancelTargetId(r.id)}
                className="shrink-0 text-sm text-red-600 hover:text-red-800 border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                キャンセル
              </button>
            )}
          </div>
        ))}
      </div>

      <Modal
        open={cancelTargetId !== null}
        title="予約をキャンセルしますか？"
        confirmLabel="キャンセルする"
        confirmVariant="danger"
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setCancelTargetId(null)}
      >
        <p>この予約をキャンセルします。この操作は取り消せません。</p>
      </Modal>
    </>
  );
}
