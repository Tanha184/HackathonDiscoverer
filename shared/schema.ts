import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const eventStatusEnum = pgEnum('event_status', ['pending', 'upcoming', 'ongoing', 'finished', 'rejected']);
export const eventFormatEnum = pgEnum('event_format', ['online', 'offline', 'hybrid']);

export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  organizerName: text("organizer_name").notNull(),
  organizerUrl: text("organizer_url"),
  registrationUrl: text("registration_url"),
  sourceUrl: text("source_url"),
  description: text("description"),
  startDatetime: timestamp("start_datetime").notNull(),
  endDatetime: timestamp("end_datetime"),
  city: text("city").notNull(),
  venue: text("venue"),
  format: eventFormatEnum("format"),
  tags: text("tags"), // comma separated
  prize: text("prize"),
  contactEmail: text("contact_email"),
  imageUrl: text("image_url"),
  status: eventStatusEnum("status").default('pending').notNull(),
  verified: boolean("verified").default(false).notNull(),
  dedupeHash: text("dedupe_hash").unique().notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
  sourceRaw: text("source_raw")
});

export const subscribers = pgTable("subscribers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").unique().notNull(),
  cityFilter: text("city_filter"),
  tagsFilter: text("tags_filter"),
  confirmed: boolean("confirmed").default(false).notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull()
});

export const adminUsers = pgTable("admin_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").unique().notNull(),
  password: text("password").notNull(),
  name: text("name"),
  role: text("role").default('admin').notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull()
});

export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  action: text("action").notNull(),
  actor: text("actor"),
  payload: text("payload"),
  createdAt: timestamp("created_at").default(sql`now()`).notNull()
});

// Relations
export const eventsRelations = relations(events, ({ many }) => ({
  auditLogs: many(auditLogs)
}));

// Insert schemas
export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  dedupeHash: true,
  status: true,
  verified: true
});

export const insertSubscriberSchema = createInsertSchema(subscribers).omit({
  id: true,
  createdAt: true,
  confirmed: true
});

export const insertAdminUserSchema = createInsertSchema(adminUsers).omit({
  id: true,
  createdAt: true
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  createdAt: true
});

// Types
export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Subscriber = typeof subscribers.$inferSelect;
export type InsertSubscriber = z.infer<typeof insertSubscriberSchema>;
export type AdminUser = typeof adminUsers.$inferSelect;
export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;

// Additional validation schemas
export const eventFilterSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(10),
  city: z.string().optional(),
  tag: z.string().optional(),
  status: z.enum(['pending', 'upcoming', 'ongoing', 'finished', 'rejected']).default('upcoming'),
  search: z.string().optional()
});

export const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export const subscriptionSchema = z.object({
  email: z.string().email(),
  cityFilter: z.string().optional(),
  tagsFilter: z.string().optional()
});
