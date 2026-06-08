'use client';

import { useState } from 'react';
import type { Event, EventFormData, EventStatus } from '@/lib/types';
import { createEvent, updateEvent, deleteEvent } from '@/lib/api/events';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { EventStatusBadge } from '@/components/events/EventStatusBadge';

const statusOptions: EventStatus[] = ['before_open', 'open', 'full', 'closed'];
const statusLabels: Record<EventStatus, string> = { before_open: '予約受付前', open: '受付中', full: '満席', closed: '終了' };

const emptyForm: EventFormData = {
  title: '',
  description: '',
  venue: '',
  eventStartAt: '',
  reservationStartAt: '',
  reservationEndAt: '',
  capacity: 100,
  status: 'before_open',
};

function toDateTimeLocal(value: string) {
  if (!value) return '';
  const date = new Date(value);
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 16);
}

function toApiDateTime(value: string) {
  return value ? new Date(value).toISOString() : value;
}

function toEventPayload(form: EventFormData): EventFormData {
  return {
    ...form,
    eventStartAt: toApiDateTime(form.eventStartAt),
    reservationStartAt: toApiDateTime(form.reservationStartAt),
    reservationEndAt: toApiDateTime(form.reservationEndAt),
  };
}

export function EventsAdminClient({ initialEvents }: { initialEvents: Event[] }) {
  const [events, setEvents] = useState(initialEvents);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Event | null>(null);
  const [form, setForm] = useState<EventFormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  function openCreate() {
    setEditTarget(null);
    setForm(emptyForm);
    setFormOpen(true);
  }

  function openEdit(event: Event) {
    setEditTarget(event);
    setForm({
      title: event.title,
      description: event.description,
      venue: event.venue,
      eventStartAt: toDateTimeLocal(event.eventStartAt),
      reservationStartAt: toDateTimeLocal(event.reservationStartAt),
      reservationEndAt: toDateTimeLocal(event.reservationEndAt),
      capacity: event.capacity,
      status: event.status,
    });
    setFormOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const payload = toEventPayload(form);
      if (editTarget) {
        const updated = await updateEvent(editTarget.id, payload);
        setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      } else {
        const created = await createEvent(payload);
        setEvents((prev) => [...prev, created]);
      }
      setFormOpen(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTargetId) return;
    setDeleting(true);
    await deleteEvent(deleteTargetId);
    setEvents((prev) => prev.filter((e) => e.id !== deleteTargetId));
    setDeleting(false);
    setDeleteTargetId(null);
  }

  function field(key: keyof EventFormData, label: string, type = 'text', extra?: React.InputHTMLAttributes<HTMLInputElement>) {
    return (
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">{label}</label>
        <input
          type={type}
          value={String(form[key])}
          onChange={(e) => setForm((f) => ({ ...f, [key]: type === 'number' ? Number(e.target.value) : e.target.value }))}
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          {...extra}
        />
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-100">イベント管理</h1>
        <Button onClick={openCreate}>+ 新規作成</Button>
      </div>

      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-700 text-gray-300 text-xs uppercase">
              <tr>
                {['ID', 'イベント名', '総枠', '予約済', '残り', 'ステータス', '操作'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {events.map((e) => (
                <tr key={e.id} className="text-gray-200 hover:bg-gray-700/50">
                  <td className="px-4 py-3 font-mono text-xs text-gray-400">{e.id}</td>
                  <td className="px-4 py-3 font-medium max-w-xs truncate">{e.title}</td>
                  <td className="px-4 py-3">{e.capacity}</td>
                  <td className="px-4 py-3">{e.reservedCount}</td>
                  <td className="px-4 py-3">{e.capacity - e.reservedCount}</td>
                  <td className="px-4 py-3"><EventStatusBadge status={e.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(e)} className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer">編集</button>
                      <button onClick={() => setDeleteTargetId(e.id)} className="text-xs text-red-400 hover:text-red-300 cursor-pointer">削除</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-10 overflow-y-auto">
          <div className="absolute inset-0 bg-black/60" onClick={() => setFormOpen(false)} />
          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-lg p-6 flex flex-col gap-4 my-4">
            <h2 className="text-lg font-semibold text-gray-900">{editTarget ? 'イベント編集' : '新規イベント作成'}</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">{field('title', 'イベント名')}</div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-700 mb-1">説明</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="col-span-2">{field('venue', '会場')}</div>
              {field('eventStartAt', '開催日時', 'datetime-local')}
              {field('reservationStartAt', '予約受付開始', 'datetime-local')}
              {field('reservationEndAt', '予約受付終了', 'datetime-local')}
              {field('capacity', '定員', 'number', { min: 1 })}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">ステータス</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as EventStatus }))}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {statusOptions.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setFormOpen(false)} disabled={saving}>キャンセル</Button>
              <Button onClick={handleSave} loading={saving}>保存</Button>
            </div>
          </div>
        </div>
      )}

      <Modal
        open={deleteTargetId !== null}
        title="イベントを削除しますか？"
        confirmLabel="削除する"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTargetId(null)}
      >
        <p>このイベントを削除します。関連する予約データも失われる可能性があります。</p>
      </Modal>
    </>
  );
}
