import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getEvent } from '@/lib/api/events';
import { EventStatusBadge } from '@/components/events/EventStatusBadge';
import { ReserveButton } from './ReserveButton';

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-3 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm text-gray-900 font-medium text-right">{value}</span>
    </div>
  );
}

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getEvent(id);
  if (!event) notFound();

  const remaining = event.capacity - event.reservedCount;
  const isFull = event.status === 'full' || remaining <= 0;
  const isNotOpen = event.status === 'before_open' || event.status === 'closed';

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <div>
        <Link href="/events" className="text-sm text-blue-600 hover:underline">
          ← イベント一覧に戻る
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-xl font-bold leading-snug">{event.title}</h1>
            <EventStatusBadge status={event.status} />
          </div>
          <p className="text-blue-100 text-sm mt-2">{event.venue}</p>
        </div>

        <div className="p-6 flex flex-col gap-6">
          <p className="text-gray-600 text-sm leading-relaxed">{event.description}</p>

          <div>
            <DetailRow label="開催日時" value={new Date(event.eventStartAt).toLocaleString('ja-JP')} />
            <DetailRow label="会場" value={event.venue} />
            <DetailRow label="総定員" value={`${event.capacity} 名`} />
            <DetailRow label="予約済み" value={`${event.reservedCount} 名`} />
            <DetailRow label="残り枠" value={`${remaining} 名`} />
            <DetailRow label="予約受付開始" value={new Date(event.reservationStartAt).toLocaleString('ja-JP')} />
            <DetailRow label="予約受付終了" value={new Date(event.reservationEndAt).toLocaleString('ja-JP')} />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-500">
              <span>予約状況</span>
              <span>{event.reservedCount} / {event.capacity}</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${isFull ? 'bg-red-500' : 'bg-blue-500'}`}
                style={{ width: `${Math.min(100, (event.reservedCount / event.capacity) * 100)}%` }}
              />
            </div>
          </div>

          <ReserveButton eventId={event.id} disabled={isFull || isNotOpen} />
        </div>
      </div>
    </div>
  );
}
