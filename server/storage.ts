import { 
  events, subscribers, adminUsers, auditLogs,
  type Event, type InsertEvent, 
  type Subscriber, type InsertSubscriber,
  type AdminUser, type InsertAdminUser,
  type AuditLog, type InsertAuditLog
} from "@shared/schema";
import { db } from "./db";
import { eq, and, ilike, desc, asc, count } from "drizzle-orm";

export interface IStorage {
  // Events
  getEvents(filters: {
    page?: number;
    limit?: number;
    city?: string;
    tag?: string;
    status?: string;
    search?: string;
  }): Promise<{ events: Event[]; total: number }>;
  getEventById(id: string): Promise<Event | undefined>;
  createEvent(event: InsertEvent & { dedupeHash: string }): Promise<Event>;
  updateEvent(id: string, updates: Partial<Event>): Promise<Event | undefined>;
  getEventByDedupeHash(hash: string): Promise<Event | undefined>;
  
  // Admin Users
  getAdminUserByEmail(email: string): Promise<AdminUser | undefined>;
  createAdminUser(user: InsertAdminUser): Promise<AdminUser>;
  
  // Subscribers
  getSubscriberByEmail(email: string): Promise<Subscriber | undefined>;
  createSubscriber(subscriber: InsertSubscriber): Promise<Subscriber>;
  confirmSubscriber(email: string): Promise<Subscriber | undefined>;
  
  // Audit Logs
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
}

export class DatabaseStorage implements IStorage {
  async getEvents(filters: {
    page?: number;
    limit?: number;
    city?: string;
    tag?: string;
    status?: string;
    search?: string;
  }) {
    const {
      page = 1,
      limit = 10,
      city,
      tag,
      status = 'upcoming',
      search
    } = filters;
    const offset = (page - 1) * limit;
    const conditions = [];
    
    if (status) {
      conditions.push(eq(events.status, status as any));
    }
    
    if (city) {
      conditions.push(ilike(events.city, `%${city}%`));
    }
    
    if (tag) {
      conditions.push(ilike(events.tags, `%${tag}%`));
    }
    
    if (search) {
      conditions.push(ilike(events.title, `%${search}%`));
    }
    
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    
    const [eventsResult, totalResult] = await Promise.all([
      db.select()
        .from(events)
        .where(whereClause)
        .orderBy(asc(events.startDatetime))
        .limit(limit)
        .offset(offset),
      db.select({ count: count() })
        .from(events)
        .where(whereClause)
    ]);
    
    return {
      events: eventsResult,
      total: totalResult[0]?.count || 0
    };
  }
  
  async getEventById(id: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event || undefined;
  }
  
  async createEvent(eventData: InsertEvent & { dedupeHash: string }): Promise<Event> {
    const [event] = await db.insert(events).values(eventData).returning();
    return event;
  }
  
  async updateEvent(id: string, updates: Partial<Event>): Promise<Event | undefined> {
    const [event] = await db.update(events)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(events.id, id))
      .returning();
    return event || undefined;
  }
  
  async getEventByDedupeHash(hash: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.dedupeHash, hash));
    return event || undefined;
  }
  
  async getAdminUserByEmail(email: string): Promise<AdminUser | undefined> {
    const [user] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
    return user || undefined;
  }
  
  async createAdminUser(userData: InsertAdminUser): Promise<AdminUser> {
    const [user] = await db.insert(adminUsers).values(userData).returning();
    return user;
  }
  
  async getSubscriberByEmail(email: string): Promise<Subscriber | undefined> {
    const [subscriber] = await db.select().from(subscribers).where(eq(subscribers.email, email));
    return subscriber || undefined;
  }
  
  async createSubscriber(subscriberData: InsertSubscriber): Promise<Subscriber> {
    const [subscriber] = await db.insert(subscribers).values(subscriberData).returning();
    return subscriber;
  }
  
  async confirmSubscriber(email: string): Promise<Subscriber | undefined> {
    const [subscriber] = await db.update(subscribers)
      .set({ confirmed: true })
      .where(eq(subscribers.email, email))
      .returning();
    return subscriber || undefined;
  }
  
  async createAuditLog(logData: InsertAuditLog): Promise<AuditLog> {
    const [log] = await db.insert(auditLogs).values(logData).returning();
    return log;
  }
}

export const storage = new DatabaseStorage();
