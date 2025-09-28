import { storage } from '../storage';
import { makeDedupeHash } from '../utils/dedupe';
import type { Event, InsertEvent } from '@shared/schema';

export class EventService {
  async createEvent(eventData: InsertEvent, actor?: string): Promise<{ event?: Event; duplicate?: Event; success: boolean }> {
    const dedupeHash = makeDedupeHash({
      title: eventData.title,
      startDatetime: eventData.startDatetime,
      organizerName: eventData.organizerName,
      city: eventData.city
    });
    
    // Check for duplicates
    const existingEvent = await storage.getEventByDedupeHash(dedupeHash);
    if (existingEvent) {
      return { duplicate: existingEvent, success: false };
    }
    
    // Create event
    const event = await storage.createEvent({
      ...eventData,
      dedupeHash
    });
    
    // Log action
    await storage.createAuditLog({
      action: 'create_event',
      actor: actor || 'public',
      payload: JSON.stringify({ id: event.id, title: event.title })
    });
    
    return { event, success: true };
  }
  
  async getEvents(filters: {
    page?: number;
    limit?: number;
    city?: string;
    tag?: string;
    status?: string;
    search?: string;
  }) {
    return storage.getEvents(filters);
  }
  
  async getEventById(id: string): Promise<Event | undefined> {
    return storage.getEventById(id);
  }
  
  async approveEvent(id: string, actor: string): Promise<Event | undefined> {
    const event = await storage.updateEvent(id, { status: 'upcoming' });
    if (event) {
      await storage.createAuditLog({
        action: 'approve_event',
        actor,
        payload: JSON.stringify({ id })
      });
    }
    return event;
  }
  
  async rejectEvent(id: string, actor: string, reason?: string): Promise<Event | undefined> {
    const event = await storage.updateEvent(id, { status: 'rejected' });
    if (event) {
      await storage.createAuditLog({
        action: 'reject_event',
        actor,
        payload: JSON.stringify({ id, reason })
      });
    }
    return event;
  }
  
  async verifyEvent(id: string, actor: string): Promise<Event | undefined> {
    const event = await storage.updateEvent(id, { verified: true, status: 'upcoming' });
    if (event) {
      await storage.createAuditLog({
        action: 'verify_event',
        actor,
        payload: JSON.stringify({ id })
      });
    }
    return event;
  }
  
  async updateEvent(id: string, updates: Partial<Event>, actor: string): Promise<Event | undefined> {
    const event = await storage.updateEvent(id, updates);
    if (event) {
      await storage.createAuditLog({
        action: 'update_event',
        actor,
        payload: JSON.stringify({ id, updates })
      });
    }
    return event;
  }
}

export const eventService = new EventService();
