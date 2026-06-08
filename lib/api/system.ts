import type { SystemStatus, AdminStats, Metrics, ChaosState } from '../types';
import { mockSystemStatus, mockAdminStats, mockMetrics, mockChaosState } from '../mock-data';

const USE_MOCK = true;

export async function getSystemStatus(): Promise<SystemStatus> {
  if (USE_MOCK) return { ...mockSystemStatus };
  const { apiGet } = await import('./client');
  return apiGet<SystemStatus>('/api/system/status');
}

export async function getAdminStats(): Promise<AdminStats> {
  if (USE_MOCK) return { ...mockAdminStats };
  const { apiGet } = await import('./client');
  return apiGet<AdminStats>('/api/admin/stats');
}

export async function getMetrics(): Promise<Metrics> {
  if (USE_MOCK) return { ...mockMetrics };
  const { apiGet } = await import('./client');
  return apiGet<Metrics>('/api/admin/metrics');
}

export async function getChaosState(): Promise<ChaosState> {
  if (USE_MOCK) return { ...mockChaosState };
  const { apiGet } = await import('./client');
  return apiGet<ChaosState>('/api/admin/chaos');
}

export async function toggleChaos(key: keyof ChaosState, value: boolean): Promise<ChaosState> {
  if (USE_MOCK) {
    (mockChaosState as unknown as Record<string, boolean>)[key] = value;
    if (key === 'dbError' || key === 'redisError') {
      const statusKey = key === 'dbError' ? 'db' : 'redis';
      mockSystemStatus[statusKey] = value ? 'down' : 'healthy';
    }
    if (key === 'apiError' || key === 'apiDelay') {
      mockSystemStatus.api = value ? (key === 'apiError' ? 'down' : 'degraded') : 'healthy';
    }
    return { ...mockChaosState };
  }
  const { apiPost } = await import('./client');
  return apiPost<ChaosState>('/api/admin/chaos', { key, value });
}
