import type { Event, EventFormData } from '../types';
import { apiGet, apiPost, apiPut, apiDelete } from './client';

export async function getEvents(): Promise<{ events: Event[] }> {
  return apiGet<{ events: Event[] }>('/events');
}

export async function getEvent(id: string): Promise<Event | null> {
  try {
    return await apiGet<Event>(`/events/${id}`);
  } catch {
    return null;
  }
}

export async function createEvent(data: EventFormData): Promise<Event> {
  return apiPost<Event>('/events', data);
}

export async function updateEvent(id: string, data: Partial<EventFormData>): Promise<Event> {
  return apiPut<Event>(`/events/${id}`, data);
}

export async function deleteEvent(id: string): Promise<void> {
  return apiDelete(`/events/${id}`);
}
