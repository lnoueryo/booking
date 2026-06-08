import { getMyReservations } from '@/lib/api/reservations';
import { ReservationList } from './ReservationList';

const USER_ID = process.env.NEXT_PUBLIC_USER_ID ?? '';

export default async function ReservationsPage() {
  const reservations = USER_ID ? await getMyReservations(USER_ID) : [];

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">予約履歴</h1>
        <p className="text-sm text-gray-500 mt-1">{reservations.length} 件</p>
      </div>
      <ReservationList initialReservations={reservations} />
    </div>
  );
}
