import { getChaosState, getSystemStatus } from '@/lib/api/system';
import { ChaosClient } from './ChaosClient';

export default async function AdminChaosPage() {
  const [chaosState, systemStatus] = await Promise.all([getChaosState(), getSystemStatus()]);
  return <ChaosClient initialState={chaosState} initialSystemStatus={systemStatus} />;
}
