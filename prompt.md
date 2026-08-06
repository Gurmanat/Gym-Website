# Prompt.md

Documentation of prompts used during development of the Gym Management Platform, Ozmo Gym & Spa (Project 2).

## Prompt 1: Initial Build Prompt

You are a senior software engineer. Build a complete, production-ready Gym Management Platform called FitHub.

Requirements:
- Full-stack Next.js 15 application with React 19, TypeScript, Tailwind CSS, and shadcn/ui
- Multiple role-based dashboards: Member, Trainer, Receptionist, Admin
- Authentication with JWT, Google Login, and OTP
- Payment integration with Razorpay
- Database with Prisma and PostgreSQL
- Booking system, attendance tracking, inventory, store, blog, and gallery
- Multi-tenant architecture to support future SaaS expansion
- Docker configuration, deployment guide, and tests

Deliverables requested:
- Project structure and configuration files
- Complete database schema
- Seed data
- Core utilities including authentication and database client
- UI component library
- Landing page
- Role-based dashboard pages
- API routes for authentication, members, bookings, and payments
- Docker and docker-compose configuration
- README with setup instructions

## Prompt 2: Production Rebuild for Ozmo Gym & Spa

Analyze the entire existing codebase before making any changes. Do not recreate or redesign the application. Preserve the existing architecture, Firebase integration, authentication, dashboards, UI, animations, and responsive layout. The goal is to make this a real production system for Ozmo Gym & Spa, Jagraon, Punjab instead of a generic gym management project.

Replace every remaining placeholder, mock implementation, hardcoded value, and dummy data with real Firestore-backed CRUD functionality. Every form, button, modal, table action, and dashboard widget must perform real database operations.

Modules to complete:
- Member management: create, edit, renew, suspend, delete
- Trainer management
- Receptionist management
- Membership plan management
- Class management
- Attendance management using QR check-in
- Booking management
- Payment management with Razorpay-ready architecture
- Invoice generation with printable PDF receipts
- Search, filters, pagination, and sorting on all admin tables
- Reports with export to PDF and CSV
- Revenue analytics
- Attendance analytics
- Membership renewal analytics
- Inventory and product management
- Store order management

Branding and content:
- Replace all generic branding with Ozmo Gym & Spa throughout the application
- Update all contact information, footer, About section, SEO metadata, Open Graph metadata, favicon, page titles, emails, invoices, membership cards, and dashboard branding
- Use realistic Indian gym pricing in INR

UI improvements requested:
- Make the application look like a premium commercial SaaS product, similar in quality to Linear, Apple, and Nike, while keeping the current dark design
- Add loading skeletons, empty states, toast notifications, and confirmation dialogs
- Improve form validation, error boundaries, responsive behavior, accessibility, and keyboard navigation
- Improve mobile dashboards

Firestore optimization requested:
- Proper collections
- Security rules
- Indexes
- Efficient queries
- Batch writes where appropriate

Performance optimization requested:
- Lazy loading
- Code splitting
- Image optimization
- Bundle optimization
- Removal of unused code and dependencies

Quality and audit requirements:
- Run a complete project audit
- Fix every TypeScript error
- Fix every ESLint warning
- Fix every runtime error
- Fix every broken route, import, and component
- Remove dead code
- Test every page, API, CRUD operation, dashboard, and user role until the application is production-ready

Final report requested, containing:
- Completed modules
- Remaining optional enhancements
- Security review
- Performance review
- Firestore structure
- Deployment checklist
- Production readiness checklist

The instruction closed with a directive not to stop until the application is polished, stable, fully functional, and ready to deploy for real customers at Ozmo Gym & Spa.

## Notes

This file should be updated with any additional prompts used as the project is refined further, per the submission requirement that Prompt.md contain all prompts used during development.
