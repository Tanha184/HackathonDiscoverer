import nodemailer from 'nodemailer';
import type { Event } from '@shared/schema';

const SMTP_CONFIG = {
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER || 'test@example.com',
    pass: process.env.SMTP_PASS || 'password'
  }
};

const SITE_URL = process.env.SITE_URL || 'http://localhost:5000';

export class EmailService {
  private transporter;
  
  constructor() {
    this.transporter = nodemailer.createTransport(SMTP_CONFIG);
  }
  
  async sendConfirmationEmail(email: string, token: string): Promise<void> {
    const confirmUrl = `${SITE_URL}/confirm?token=${token}`;
    
    await this.transporter.sendMail({
      from: `"HackDiscover" <${SMTP_CONFIG.auth.user}>`,
      to: email,
      subject: 'Confirm your subscription to HackDiscover',
      html: `
        <div style="max-width: 600px; margin: 0 auto; font-family: 'Poppins', sans-serif;">
          <h1 style="color: #e11d48;">Welcome to HackDiscover!</h1>
          <p>Thank you for subscribing to our hackathon updates.</p>
          <p>Please click the button below to confirm your subscription:</p>
          <a href="${confirmUrl}" 
             style="display: inline-block; background: #e11d48; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600;">
            Confirm Subscription
          </a>
          <p>If you didn't sign up for this, you can safely ignore this email.</p>
        </div>
      `
    });
  }
  
  async sendWeeklyDigest(email: string, events: Event[]): Promise<void> {
    const eventsHtml = events.map(event => `
      <div style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin-bottom: 16px;">
        <h3 style="margin: 0 0 8px 0; color: #1f2937;">${event.title}</h3>
        <p style="margin: 0 0 8px 0; color: #6b7280;">
          📅 ${new Date(event.startDatetime).toLocaleDateString()}
          ${event.endDatetime ? ` - ${new Date(event.endDatetime).toLocaleDateString()}` : ''}
        </p>
        <p style="margin: 0 0 8px 0; color: #6b7280;">📍 ${event.city}</p>
        <p style="margin: 0 0 12px 0; color: #6b7280;">${event.description || 'No description available'}</p>
        <a href="${event.registrationUrl || event.sourceUrl || '#'}" 
           style="display: inline-block; background: #e11d48; color: white; padding: 8px 16px; text-decoration: none; border-radius: 6px; font-size: 14px;">
          Register Now
        </a>
      </div>
    `).join('');
    
    await this.transporter.sendMail({
      from: `"HackDiscover" <${SMTP_CONFIG.auth.user}>`,
      to: email,
      subject: 'This Week\'s Hackathons - HackDiscover',
      html: `
        <div style="max-width: 600px; margin: 0 auto; font-family: 'Poppins', sans-serif;">
          <h1 style="color: #e11d48;">This Week's Hackathons</h1>
          <p>Here are the latest hackathons happening this week:</p>
          ${eventsHtml}
          <hr style="margin: 32px 0; border: none; border-top: 1px solid #e5e7eb;">
          <p style="font-size: 14px; color: #6b7280; text-align: center;">
            <a href="${SITE_URL}/unsubscribe?email=${encodeURIComponent(email)}" style="color: #6b7280;">Unsubscribe</a> | 
            <a href="${SITE_URL}" style="color: #6b7280;">Visit HackDiscover</a>
          </p>
        </div>
      `
    });
  }
  
  async sendEventSubmissionConfirmation(email: string, eventTitle: string): Promise<void> {
    await this.transporter.sendMail({
      from: `"HackDiscover" <${SMTP_CONFIG.auth.user}>`,
      to: email,
      subject: 'Event Submission Received - HackDiscover',
      html: `
        <div style="max-width: 600px; margin: 0 auto; font-family: 'Poppins', sans-serif;">
          <h1 style="color: #e11d48;">Event Submission Received</h1>
          <p>Thank you for submitting "${eventTitle}" to HackDiscover!</p>
          <p>Your event is now pending review by our team. We'll notify you once it's approved and live on the platform.</p>
          <p>This typically takes 1-2 business days.</p>
        </div>
      `
    });
  }
}

export const emailService = new EmailService();
