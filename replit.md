# Overview

HackDiscover is a hackathon discovery platform built as an MVP web application for discovering and participating in hackathons across Pakistan. The platform provides a modern, responsive interface inspired by Product Hunt, Devpost, AngelList, and Eventbrite, featuring event listings, submission capabilities, email alerts, and admin moderation tools.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18+ with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: Zustand for authentication state with localStorage persistence
- **Data Fetching**: TanStack Query (React Query) for server state management with custom query client
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod schema validation using @hookform/resolvers
- **Styling**: Tailwind CSS with custom design system using CSS variables for theming

## Backend Architecture
- **Runtime**: Node.js 18+ with Express.js framework using ES modules
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL) via @neondatabase/serverless
- **Authentication**: JWT-based authentication with bcrypt for password hashing
- **API Design**: RESTful API with clear resource endpoints and proper HTTP status codes
- **Validation**: Zod schemas for request/response validation with custom middleware
- **Rate Limiting**: Express rate limiting middleware for API protection
- **Email**: Nodemailer with SMTP adapter for transactional emails

## Data Layer Design
- **Schema Design**: Drizzle schema with PostgreSQL enums for status and format fields
- **Deduplication**: SHA-1 hash-based duplicate detection using normalized title, date, organizer, and city
- **Audit Logging**: Comprehensive audit trail for admin actions and system events
- **Data Models**: Events, subscribers, admin users, and audit logs with proper relationships

## Authentication & Authorization
- **Admin Authentication**: JWT tokens with 8-hour expiration for admin panel access
- **Role-based Access**: Admin role verification middleware for protected endpoints
- **Session Management**: Token storage in localStorage with automatic refresh handling
- **Security**: Bcrypt password hashing with 12 salt rounds and secure token verification

## Email System
- **Email Service**: Abstracted email service with nodemailer implementation
- **Transactional Emails**: Subscription confirmations and weekly digest functionality
- **Template System**: HTML email templates with responsive design matching site branding
- **Provider Abstraction**: Configurable SMTP settings for different email providers

## Development Tooling
- **Build System**: Vite with hot module replacement and development server integration
- **TypeScript**: Strict type checking with shared types between frontend and backend
- **Database Migrations**: Drizzle Kit for schema migrations and database management
- **Code Quality**: ESLint and TypeScript compiler for code validation
- **Path Aliases**: Configured path mapping for clean imports (@/, @shared/, @assets/)

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL dialect support

## UI Component Libraries
- **Radix UI**: Headless component primitives for accessibility and functionality
- **shadcn/ui**: Pre-built component library with consistent design system
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens

## Development Tools
- **Vite**: Modern build tool with plugin ecosystem for React development
- **TanStack Query**: Server state management with caching and synchronization
- **React Hook Form**: Performant form library with validation integration
- **Zod**: TypeScript-first schema validation for runtime type safety

## Authentication & Security
- **jsonwebtoken**: JWT token generation and verification
- **bcrypt**: Password hashing and comparison
- **express-rate-limit**: API rate limiting middleware

## Email Services
- **nodemailer**: Email sending library with SMTP transport
- **SMTP Provider**: Configurable email service (Gmail SMTP for development)

## Utility Libraries
- **date-fns**: Date manipulation and formatting utilities
- **clsx & tailwind-merge**: Conditional CSS class handling
- **lucide-react**: Icon library with consistent design system
- **nanoid**: Secure URL-friendly unique ID generator

## Replit Integration
- **@replit/vite-plugin-***: Development plugins for Replit environment integration
- **Runtime Error Overlay**: Development error handling and debugging tools