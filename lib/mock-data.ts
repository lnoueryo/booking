import type { AdminStats, Metrics, SystemStatus, ChaosState } from './types';

export const mockSystemStatus: SystemStatus = {
  api: 'healthy',
  db: 'healthy',
  redis: 'healthy',
  queue: 'healthy',
};

export const mockAdminStats: AdminStats = {
  totalEvents: 5,
  totalReservations: 0,
  failedReservations: 0,
  errorRate: 0,
  avgResponseTimeMs: 0,
};

export const mockMetrics: Metrics = {
  requestCount: 0,
  successCount: 0,
  failureCount: 0,
  errorRate: 0,
  avgResponseTimeMs: 0,
  p95ResponseTimeMs: 0,
  reservationSuccessCount: 0,
  reservationFailureCount: 0,
};

export const mockChaosState: ChaosState = {
  apiDelay: false,
  apiError: false,
  dbError: false,
  redisError: false,
  reservationFailure: false,
  inventoryConflict: false,
};
