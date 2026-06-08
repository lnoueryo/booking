import Link from 'next/link';

interface SearchParams {
  id?: string;
  eventName?: string;
  reservedAt?: string;
  userName?: string;
}

export default async function ReservationCompletePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { id, eventName, reservedAt, userName } = await searchParams;

  return (
    <div className="max-w-md mx-auto py-12 flex flex-col items-center gap-6">
      <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
        <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">予約完了</h1>
        <p className="text-gray-500 text-sm mt-1">予約が正常に完了しました</p>
      </div>

      <div className="w-full bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
        {[
          { label: '予約番号', value: id ?? '-' },
          { label: 'イベント名', value: eventName ?? '-' },
          { label: '予約日時', value: reservedAt ? new Date(reservedAt).toLocaleString('ja-JP') : '-' },
          { label: '予約者名', value: userName ?? '-' },
        ].map((row) => (
          <div key={row.label} className="flex justify-between px-5 py-3">
            <span className="text-sm text-gray-500">{row.label}</span>
            <span className="text-sm font-medium text-gray-900">{row.value}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full">
        <Link
          href="/events"
          className="flex-1 text-center py-2.5 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          イベント一覧に戻る
        </Link>
        <Link
          href="/reservations"
          className="flex-1 text-center py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          予約履歴を見る
        </Link>
      </div>
    </div>
  );
}
