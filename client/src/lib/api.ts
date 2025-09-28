import { apiRequest } from "./queryClient";

export interface Event {
  id: string;
  title: string;
  organizerName: string;
  organizerUrl?: string;
  registrationUrl?: string;
  sourceUrl?: string;
  description?: string;
  startDatetime: string;
  endDatetime?: string;
  city: string;
  venue?: string;
  format?: 'online' | 'offline' | 'hybrid';
  tags?: string;
  prize?: string;
  contactEmail?: string;
  imageUrl?: string;
  status: 'pending' | 'upcoming' | 'ongoing' | 'finished' | 'rejected';
  verified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EventFilters {
  page?: number;
  limit?: number;
  city?: string;
  tag?: string;
  status?: string;
  search?: string;
}

export interface EventsResponse {
  events: Event[];
  total: number;
}

export const api = {
  // Public API
  async getEvents(filters: EventFilters = {}): Promise<EventsResponse> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    const response = await apiRequest('GET', `/api/events?${params}`);
    return response.json();
  },

  async getEvent(id: string): Promise<Event> {
    const response = await apiRequest('GET', `/api/events/${id}`);
    return response.json();
  },

  async submitEvent(event: Partial<Event>): Promise<{ id: string; status: string; message: string }> {
    const response = await apiRequest('POST', '/api/events', event);
    return response.json();
  },

  async subscribe(data: { email: string; cityFilter?: string; tagsFilter?: string }): Promise<{ message: string; id: string }> {
    const response = await apiRequest('POST', '/api/subscribe', data);
    return response.json();
  },

  // Auth API
  async login(email: string, password: string): Promise<{ token: string; user: any }> {
    const response = await apiRequest('POST', '/api/auth/login', { email, password });
    return response.json();
  },

  // Admin API
  async getPendingEvents(): Promise<EventsResponse> {
    const response = await apiRequest('GET', '/api/admin/events/pending');
    return response.json();
  },

  async getAllEventsAdmin(filters: EventFilters = {}): Promise<EventsResponse> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    const response = await apiRequest('GET', `/api/admin/events?${params}`);
    return response.json();
  },

  async approveEvent(id: string): Promise<{ message: string; event: Event }> {
    const response = await apiRequest('POST', `/api/admin/events/${id}/approve`);
    return response.json();
  },

  async rejectEvent(id: string, reason?: string): Promise<{ message: string; event: Event }> {
    const response = await apiRequest('POST', `/api/admin/events/${id}/reject`, { reason });
    return response.json();
  },

  async verifyEvent(id: string): Promise<{ message: string; event: Event }> {
    const response = await apiRequest('POST', `/api/admin/events/${id}/verify`);
    return response.json();
  },

  async updateEvent(id: string, updates: Partial<Event>): Promise<{ message: string; event: Event }> {
    const response = await apiRequest('PUT', `/api/admin/events/${id}`, updates);
    return response.json();
  },

  async bulkApprove(eventIds: string[]): Promise<{ message: string; approved: number; total: number }> {
    const response = await apiRequest('POST', '/api/admin/events/bulk-approve', { eventIds });
    return response.json();
  },

  async bulkReject(eventIds: string[], reason?: string): Promise<{ message: string; rejected: number; total: number }> {
    const response = await apiRequest('POST', '/api/admin/events/bulk-reject', { eventIds, reason });
    return response.json();
  }
};
