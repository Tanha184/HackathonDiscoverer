import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { eventService } from "./services/eventService";
import { authService } from "./services/authService";
import { emailService } from "./services/emailService";
import { requireAuth, requireAdminRole, type AuthenticatedRequest } from "./middleware/auth";
import { validateBody, validateQuery } from "./middleware/validation";
import { publicApiLimiter, submissionLimiter, authLimiter } from "./middleware/rateLimit";
import {
  insertEventSchema,
  insertSubscriberSchema,
  adminLoginSchema,
  eventFilterSchema,
  subscriptionSchema,
  type Event
} from "@shared/schema";
import crypto from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  // Apply rate limiting to all API routes
  app.use('/api', publicApiLimiter);

  // Public Events API
  app.get('/api/events', 
    validateQuery(eventFilterSchema),
    async (req, res, next) => {
      try {
        const filters = req.query as any;
        const result = await eventService.getEvents(filters);
        res.json(result);
      } catch (error) {
        next(error);
      }
    }
  );

  app.get('/api/events/:id', async (req, res, next) => {
    try {
      const event = await eventService.getEventById(req.params.id);
      if (!event) {
        return res.status(404).json({ error: 'Event not found' });
      }
      res.json(event);
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/events',
    submissionLimiter,
    validateBody(insertEventSchema),
    async (req, res, next) => {
      try {
        const result = await eventService.createEvent(req.body, req.ip);
        
        if (!result.success && result.duplicate) {
          return res.status(409).json({
            error: 'Duplicate event detected',
            existing: result.duplicate
          });
        }
        
        // Send confirmation email if contact email provided
        if (req.body.contactEmail) {
          try {
            await emailService.sendEventSubmissionConfirmation(
              req.body.contactEmail,
              req.body.title
            );
          } catch (emailError) {
            console.error('Failed to send confirmation email:', emailError);
          }
        }
        
        res.status(201).json({
          id: result.event!.id,
          status: result.event!.status,
          message: 'Event submitted successfully and is pending review'
        });
      } catch (error) {
        next(error);
      }
    }
  );

  // Subscription API
  app.post('/api/subscribe',
    validateBody(subscriptionSchema),
    async (req, res, next) => {
      try {
        const existing = await storage.getSubscriberByEmail(req.body.email);
        if (existing) {
          return res.status(409).json({
            error: 'Email already subscribed',
            confirmed: existing.confirmed
          });
        }
        
        const subscriber = await storage.createSubscriber(req.body);
        const confirmToken = crypto.randomBytes(32).toString('hex');
        
        // Send confirmation email
        try {
          await emailService.sendConfirmationEmail(req.body.email, confirmToken);
        } catch (emailError) {
          console.error('Failed to send confirmation email:', emailError);
        }
        
        res.status(201).json({
          message: 'Subscription created. Please check your email to confirm.',
          id: subscriber.id
        });
      } catch (error) {
        next(error);
      }
    }
  );

  app.get('/api/confirm', async (req, res, next) => {
    try {
      const { token, email } = req.query;
      
      if (!email || typeof email !== 'string') {
        return res.status(400).json({ error: 'Email parameter required' });
      }
      
      const subscriber = await storage.confirmSubscriber(email);
      if (!subscriber) {
        return res.status(404).json({ error: 'Subscriber not found' });
      }
      
      res.json({
        message: 'Subscription confirmed successfully!',
        subscriber: { id: subscriber.id, email: subscriber.email }
      });
    } catch (error) {
      next(error);
    }
  });

  // Auth API
  app.post('/api/auth/login',
    authLimiter,
    validateBody(adminLoginSchema),
    async (req, res, next) => {
      try {
        const result = await authService.login(req.body.email, req.body.password);
        if (!result) {
          return res.status(401).json({ error: 'Invalid credentials' });
        }
        res.json(result);
      } catch (error) {
        next(error);
      }
    }
  );

  // Admin API - All routes require authentication
  app.use('/api/admin', requireAuth, requireAdminRole);

  app.get('/api/admin/events/pending', async (req: AuthenticatedRequest, res, next) => {
    try {
      const result = await eventService.getEvents({ status: 'pending', limit: 100 });
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  app.get('/api/admin/events', async (req: AuthenticatedRequest, res, next) => {
    try {
      const filters = req.query as any;
      const result = await eventService.getEvents(filters);
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/admin/events/:id/approve', async (req: AuthenticatedRequest, res, next) => {
    try {
      const event = await eventService.approveEvent(req.params.id, req.user!.email);
      if (!event) {
        return res.status(404).json({ error: 'Event not found' });
      }
      res.json({ message: 'Event approved successfully', event });
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/admin/events/:id/reject', async (req: AuthenticatedRequest, res, next) => {
    try {
      const { reason } = req.body;
      const event = await eventService.rejectEvent(req.params.id, req.user!.email, reason);
      if (!event) {
        return res.status(404).json({ error: 'Event not found' });
      }
      res.json({ message: 'Event rejected successfully', event });
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/admin/events/:id/verify', async (req: AuthenticatedRequest, res, next) => {
    try {
      const event = await eventService.verifyEvent(req.params.id, req.user!.email);
      if (!event) {
        return res.status(404).json({ error: 'Event not found' });
      }
      res.json({ message: 'Event verified successfully', event });
    } catch (error) {
      next(error);
    }
  });

  app.put('/api/admin/events/:id', 
    validateBody(insertEventSchema.partial()),
    async (req: AuthenticatedRequest, res, next) => {
      try {
        const event = await eventService.updateEvent(req.params.id, req.body, req.user!.email);
        if (!event) {
          return res.status(404).json({ error: 'Event not found' });
        }
        res.json({ message: 'Event updated successfully', event });
      } catch (error) {
        next(error);
      }
    }
  );

  // Bulk actions
  app.post('/api/admin/events/bulk-approve', async (req: AuthenticatedRequest, res, next) => {
    try {
      const { eventIds } = req.body;
      if (!Array.isArray(eventIds)) {
        return res.status(400).json({ error: 'eventIds must be an array' });
      }
      
      const results = await Promise.all(
        eventIds.map(id => eventService.approveEvent(id, req.user!.email))
      );
      
      const approved = results.filter(Boolean);
      res.json({
        message: `${approved.length} events approved successfully`,
        approved: approved.length,
        total: eventIds.length
      });
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/admin/events/bulk-reject', async (req: AuthenticatedRequest, res, next) => {
    try {
      const { eventIds, reason } = req.body;
      if (!Array.isArray(eventIds)) {
        return res.status(400).json({ error: 'eventIds must be an array' });
      }
      
      const results = await Promise.all(
        eventIds.map(id => eventService.rejectEvent(id, req.user!.email, reason))
      );
      
      const rejected = results.filter(Boolean);
      res.json({
        message: `${rejected.length} events rejected successfully`,
        rejected: rejected.length,
        total: eventIds.length
      });
    } catch (error) {
      next(error);
    }
  });

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  const httpServer = createServer(app);
  return httpServer;
}
