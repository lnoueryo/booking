import { getEvents } from '@/lib/api/events';
import { EventsAdminClient } from './EventsAdminClient';

export default async function AdminEventsPage() {
  const { events } = await getEvents();
  return <EventsAdminClient initialEvents={events} />;
}
