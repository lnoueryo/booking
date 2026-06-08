import { Suspense } from 'react';
import { getEvents } from '@/lib/api/events';
import { EventCard } from '@/components/events/EventCard';
import { EventFilter } from '@/components/events/EventFilter';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';
import type { EventStatus } from '@/lib/types';

interface SearchParams {
  q?: string;
  status?: string;
}

export default async function EventsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { q, status } = await searchParams;
  const { events } = await getEvents();

  const filtered = events.filter((e) => {
    const matchQ = !q || e.title.toLowerCase().includes(q.toLowerCase()) || e.venue.toLowerCase().includes(q.toLowerCase());
    const matchStatus = !status || status === 'all' || e.status === (status as EventStatus);
    return matchQ && matchStatus;
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">イベント一覧</h1>
        <p className="text-sm text-gray-500 mt-1">{events.length} 件のイベント</p>
      </div>

      <Suspense fallback={null}>
        <EventFilter />
      </Suspense>

      {filtered.length === 0 ? (
        <EmptyState title="イベントが見つかりません" description="検索条件を変更してお試しください" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
