'use client';

import { useState } from 'react';
import type { Event, Reservation, ReservationFormData, ReservationStatus } from '@/lib/types';
import { ReservationStatusBadge } from '@/components/reservations/ReservationStatusBadge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { deleteReservation, updateReservation } from '@/lib/api/reservations';

const statusOptions: Array<{ value: ReservationStatus | 'all'; label: string }> = [
  { value: 'all', label: 'すべて' },
  { value: 'reserved', label: '予約済み' },
  { value: 'canceled', label: 'キャンセル済み' },
];

const editableStatusOptions: Array<{ value: ReservationStatus; label: string }> = [
  { value: 'reserved', label: '予約済み' },
  { value: 'canceled', label: 'キャンセル済み' },
];

export function ReservationsAdminClient({ reservations: initialReservations, events }: { reservations: Reservation[]; events: Event[] }) {
  const [reservations, setReservations] = useState(initialReservations);
  const [status, setStatus] = useState<ReservationStatus | 'all'>('all');
  const [eventFilter, setEventFilter] = useState('all');
  const [editTarget, setEditTarget] = useState<Reservation | null>(null);
  const [form, setForm] = useState<ReservationFormData>({ eventId: '', status: 'reserved' });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Reservation | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const filtered = reservations.filter((r) => {
    const matchStatus = status === 'all' || r.status === status;
    const matchEvent = eventFilter === 'all' || r.eventId === eventFilter;
    return matchStatus && matchEvent;
  });

  function openEdit(reservation: Reservation) {
    setEditTarget(reservation);
    setForm({ eventId: reservation.eventId, status: reservation.status });
  }

  async function handleSave() {
    if (!editTarget) return;
    setSaving(true);
    try {
      const updated = await updateReservation(editTarget.id, form);
      setReservations((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      setEditTarget(null);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteReservation(deleteTarget.id);
      setReservations((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : '予約の削除に失敗しました');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-100">予約管理</h1>
        <span className="text-sm text-gray-400">{filtered.length} 件表示</span>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="flex gap-1.5 flex-wrap">
          {statusOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setStatus(opt.value)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                status === opt.value ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <select
          value={eventFilter}
          onChange={(e) => setEventFilter(e.target.value)}
          className="px-3 py-1.5 bg-gray-700 text-gray-200 text-sm rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">すべてのイベント</option>
          {events.map((e) => (
            <option key={e.id} value={e.id}>{e.title}</option>
          ))}
        </select>
      </div>

      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-700 text-gray-300 text-xs uppercase">
              <tr>
                {['予約番号', 'イベント名', 'ユーザー', '予約日時', 'ステータス', '操作'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {filtered.map((r) => (
                <tr key={r.id} className="text-gray-200 hover:bg-gray-700/50">
                  <td className="px-4 py-3 font-mono text-xs text-gray-400 whitespace-nowrap">{r.reservationNumber}</td>
                  <td className="px-4 py-3 max-w-xs truncate">{r.event.title}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{r.user.name}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-400">
                    {new Date(r.createdAt).toLocaleString('ja-JP')}
                  </td>
                  <td className="px-4 py-3"><ReservationStatusBadge status={r.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(r)} className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer">編集</button>
                      <button
                        onClick={() => {
                          setDeleteError('');
                          setDeleteTarget(r);
                        }}
                        className="text-xs text-red-400 hover:text-red-300 cursor-pointer"
                      >
                        削除
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="py-12 text-center text-gray-500">該当する予約がありません</div>
        )}
      </div>

      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setEditTarget(null)} />
          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md p-6 flex flex-col gap-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">予約編集</h2>
              <p className="text-xs text-gray-500 mt-1 font-mono">{editTarget.reservationNumber}</p>
            </div>

            <div className="grid gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">イベント</label>
                <select
                  value={form.eventId}
                  onChange={(e) => setForm((f) => ({ ...f, eventId: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {events.map((e) => (
                    <option key={e.id} value={e.id}>{e.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">ステータス</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as ReservationStatus }))}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {editableStatusOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div className="rounded-lg bg-gray-50 border border-gray-200 p-3 text-sm text-gray-600">
                <p className="font-medium text-gray-800">{editTarget.user.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">{editTarget.user.email}</p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setEditTarget(null)} disabled={saving}>キャンセル</Button>
              <Button onClick={handleSave} loading={saving}>保存</Button>
            </div>
          </div>
        </div>
      )}

      <Modal
        open={deleteTarget !== null}
        title="予約を削除しますか？"
        confirmLabel="削除する"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      >
        <p>
          {deleteTarget?.reservationNumber} を削除します。この操作は取り消せません。
        </p>
        {deleteError && (
          <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {deleteError}
          </p>
        )}
      </Modal>
    </>
  );
}
