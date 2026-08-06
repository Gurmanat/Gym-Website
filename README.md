# Ozmo Gym & Spa - Gym Management Platform

Project 2 of the CK Tech Hub AI Generalist Program capstone submission.

## Overview

A full-stack gym management platform built for Ozmo Gym & Spa, Jagraon, Punjab. The system covers the public-facing business website along with role-based dashboards for Admin, Trainer, Receptionist, and Member, backed by real database operations.

## Tech Stack

- Next.js 15, React 19, TypeScript
- Tailwind CSS, shadcn/ui components
- Firebase / Firestore for data and authentication
- JWT-based sessions, bcrypt password hashing
- Razorpay-ready payment architecture
- Docker and docker-compose for containerized deployment

## Features

### Public Website
- Hero section with call-to-action buttons
- About company, mission and vision
- Services and features / why choose us
- Membership plans and pricing in INR
- FAQ section
- Contact form and newsletter subscription (frontend only)
- Footer with contact details and social links
- Responsive design across devices

### Platform / Dashboards
- Role-based dashboards: Admin, Trainer, Receptionist, Member
- Member management: create, edit, renew, suspend, delete
- Trainer and receptionist management
- Membership plan management
- Class management and booking system with waitlist and capacity control
- Attendance tracking with QR code check-in
- Payment management with invoicing and printable PDF receipts
- Search, filters, pagination, and sorting on admin tables
- Reports with export to PDF and CSV
- Revenue, attendance, and membership renewal analytics
- Inventory and store order management
- Workout and diet plan creation
- Progress tracking with measurements and photos
- Blog, gallery, and testimonials
- Loading skeletons, empty states, toast notifications, and confirmation dialogs
- Error boundaries and improved accessibility and keyboard navigation

## Architecture

```
src/
├── app/
│   ├── (auth)/          Login and register pages
│   ├── (dashboard)/     Dashboard pages by role
│   └── api/             API routes
├── components/
│   ├── ui/              shadcn/ui style components
│   ├── layout/          Sidebar, navbar, dashboard layout
│   └── dashboard/       Dashboard widgets
├── lib/                 Utilities, auth, Firestore/Prisma clients
├── hooks/                Custom React hooks
└── types/                TypeScript types
```

## Setup

1. Clone the repository.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and fill in credentials (database, JWT secret, Razorpay keys, Firebase config).
4. Set up the database and seed data:
   - `npx prisma migrate dev`
   - `npx prisma db seed`
5. Run the development server: `npm run dev`

## Docker Deployment

```
docker-compose up -d
```

## Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@fithub.com | password123 |
| Member | rahul@example.com | password123 |
| Trainer | rajesh@fithub.com | password123 |
| Reception | reception@fithub.com | password123 |

## Status

Rebranded from the initial FitHub concept to Ozmo Gym & Spa, Jagraon, Punjab, with real Firestore-backed CRUD functionality replacing all placeholder and mock data. Ongoing work includes a full project audit, remaining API routes, and production readiness checks per the deployment checklist.

## Deliverables

- Git Repository: [to be added]
- Prompt.md: documents all prompts used during development
- Live Prototype / Deployment Link

https://gym-management-delta-one.vercel.app/
