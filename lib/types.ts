export type EventStatus = 'before_open' | 'open' | 'full' | 'closed';

export type ReservationStatus = 'reserved' | 'canceled';

export type SystemComponentStatus = 'healthy' | 'degraded' | 'down';

export interface SystemStatus {
  api: SystemComponentStatus;
  db: SystemComponentStatus;
  redis: SystemComponentStatus;
  queue: SystemComponentStatus;
}

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  venue: string;
  eventStartAt: string;
  reservationStartAt: string;
  reservationEndAt: string;
  capacity: number;
  reservedCount: number;
  status: EventStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Reservation {
  id: string;
  reservationNumber: string;
  eventId: string;
  userId: string;
  status: ReservationStatus;
  createdAt: string;
  updatedAt: string;
  event: Event;
  user: User;
}

export interface AdminStats {
  totalEvents: number;
  totalReservations: number;
  failedReservations: number;
  errorRate: number;
  avgResponseTimeMs: number;
}

export interface Metrics {
  requestCount: number;
  successCount: number;
  failureCount: number;
  errorRate: number;
  avgResponseTimeMs: number;
  p95ResponseTimeMs: number;
  reservationSuccessCount: number;
  reservationFailureCount: number;
}

export interface ChaosState {
  apiDelay: boolean;
  apiError: boolean;
  dbError: boolean;
  redisError: boolean;
  reservationFailure: boolean;
  inventoryConflict: boolean;
}

export interface ApiResponse<T> {
  data: T;
  error?: string;
}

export interface EventFormData {
  title: string;
  description: string;
  venue: string;
  eventStartAt: string;
  reservationStartAt: string;
  reservationEndAt: string;
  capacity: number;
  status: EventStatus;
}

export interface ReservationFormData {
  eventId: string;
  status: ReservationStatus;
}
