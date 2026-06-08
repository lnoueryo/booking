import { getAllReservations } from '@/lib/api/reservations';
import { getEvents } from '@/lib/api/events';
import { ReservationsAdminClient } from './ReservationsAdminClient';

export default async function AdminReservationsPage() {
  const [reservations, events] = await Promise.all([getAllReservations(), getEvents()]);
  return <ReservationsAdminClient reservations={reservations} events={events} />;
}
