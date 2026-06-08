'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { createReservation } from '@/lib/api/reservations';

interface ReserveButtonProps {
  eventId: string;
  disabled?: boolean;
}

type State = 'idle' | 'loading' | 'success' | 'error';

const USER_ID = process.env.NEXT_PUBLIC_USER_ID ?? '';

export function ReserveButton({ eventId, disabled }: ReserveButtonProps) {
  const router = useRouter();
  const [state, setState] = useState<State>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleReserve() {
    if (state === 'loading' || state === 'success') return;
    if (!USER_ID) {
      setState('error');
      setErrorMsg('NEXT_PUBLIC_USER_ID が設定されていません');
      return;
    }
    setState('loading');
    setErrorMsg('');
    const result = await createReservation(eventId, USER_ID);
    if (result.success) {
      setState('success');
      const params = new URLSearchParams({
        id: result.reservation.reservationNumber,
        eventName: result.reservation.event.title,
        reservedAt: result.reservation.createdAt,
        userName: result.reservation.user.name,
      });
      router.push(`/reservations/complete?${params.toString()}`);
    } else {
      setState('error');
      setErrorMsg(result.error ?? '予約に失敗しました');
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <Button
        size="lg"
        onClick={handleReserve}
        disabled={disabled || state === 'success'}
        loading={state === 'loading'}
        className="w-full"
      >
        {state === 'success' ? '予約完了' : disabled ? '予約不可' : '予約する'}
      </Button>

      {state === 'error' && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          <p className="font-medium">予約に失敗しました</p>
          <p className="text-xs mt-0.5 text-red-600">{errorMsg}</p>
          <button className="text-xs underline mt-1 cursor-pointer" onClick={() => setState('idle')}>
            再試行する
          </button>
        </div>
      )}

      {state === 'success' && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-700">
          予約が完了しました。リダイレクト中...
        </div>
      )}
    </div>
  );
}
