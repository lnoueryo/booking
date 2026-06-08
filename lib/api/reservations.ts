import type { Reservation, ReservationFormData } from '../types';
import { apiGet, apiPost, apiPut, apiDelete } from './client';

export interface CreateReservationResult {
  reservation: Reservation;
  success: boolean;
  error?: string;
}

export async function getMyReservations(userId: string): Promise<Reservation[]> {
  const all = await apiGet<Reservation[]>('/reservations');
  return all.filter((r) => r.userId === userId);
}

export async function getAllReservations(): Promise<Reservation[]> {
  return apiGet<Reservation[]>('/reservations');
}

const ERROR_MESSAGES: Record<string, string> = {
  'Event is not open for reservation': 'このイベントは現在予約を受け付けていません',
  'Reservation period has not started yet': 'まだ予約受付期間が始まっていません',
  'Reservation period has ended': '予約受付期間が終了しています',
  'Event is fully booked': '満席のため予約できません',
  'User has already reserved this event': 'すでにこのイベントを予約済みです',
};

function toJapanese(msg: string): string {
  for (const [en, ja] of Object.entries(ERROR_MESSAGES)) {
    if (msg.includes(en)) return ja;
  }
  return msg;
}

export async function createReservation(eventId: string, userId: string): Promise<CreateReservationResult> {
  try {
    const reservation = await apiPost<Reservation>('/reservations', { eventId, userId });
    return { reservation, success: true };
  } catch (e) {
    const raw = e instanceof Error ? e.message : '予約に失敗しました';
    return { reservation: null as unknown as Reservation, success: false, error: toJapanese(raw) };
  }
}

export async function cancelReservation(reservationId: string): Promise<void> {
  await apiDelete(`/reservations/${reservationId}/cancel`);
}

export async function updateReservation(id: string, data: Partial<ReservationFormData>): Promise<Reservation> {
  return apiPut<Reservation>(`/reservations/${id}`, data);
}

export async function deleteReservation(id: string): Promise<void> {
  return apiDelete(`/reservations/${id}`);
}
