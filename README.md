# Mortgage Lead Engine MVP

A web-based lead qualification platform connecting pre-qualified mortgage seekers with advisors. Hebrew RTL interface.

## Tech Stack

### Frontend
- React 18 with TypeScript
- Tailwind CSS
- React Hook Form + Zod
- Vite
- React Router DOM

### Backend
- Node.js with Express
- TypeScript
- PostgreSQL
- Prisma ORM
- JWT Authentication

## Project Structure

```
mortgage-lead-engine/
├── frontend/           # React frontend application
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── hooks/      # Custom hooks
│   │   ├── types/      # TypeScript types
│   │   └── utils/      # Utilities (API client)
│   └── package.json
├── backend/            # Express backend API
│   ├── src/
│   │   ├── routes/     # API routes
│   │   ├── services/   # Business logic
│   │   └── middleware/ # Auth & error handling
│   ├── prisma/         # Database schema
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js 18+
- PostgreSQL database
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Update `.env` with your database URL:
```
DATABASE_URL="postgresql://user:password@localhost:5432/mortgage_leads"
JWT_SECRET="your-secret-key"
```

5. Generate Prisma client and push schema:
```bash
npm run db:generate
npm run db:push
```

6. Start development server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Creating First Admin

Before using the admin dashboard, create an admin user:

```bash
curl -X POST http://localhost:4000/api/admin/create \
  -H "Content-Type: application/json" \
  -d '{"name": "Admin", "email": "admin@example.com", "password": "password123"}'
```

## Features

### Public
- Landing page with value proposition
- Multi-step mortgage questionnaire
- Automatic qualification scoring
- Conversation request submission

### Admin Dashboard
- Dashboard with statistics
- Lead management (view, approve, reject, assign)
- Advisor management (create, activate, deactivate)
- Billing tracker

### Advisor Portal
- View assigned leads
- Mark leads as contacted
- Submit feedback
- View statistics

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login (admin/advisor)
- `POST /api/auth/register` - Register user

### Questionnaires
- `POST /api/questionnaires` - Submit questionnaire
- `GET /api/questionnaires/:id` - Get questionnaire
- `GET /api/questionnaires` - List all (admin only)

### Leads
- `GET /api/leads` - List leads (admin only)
- `GET /api/leads/my-leads` - List advisor's leads
- `GET /api/leads/:id` - Get lead details
- `PATCH /api/leads/:id` - Update lead status
- `GET /api/leads/billing/summary` - Billing summary

### Advisors
- `GET /api/advisors` - List advisors (admin only)
- `POST /api/advisors` - Create advisor (admin only)
- `PATCH /api/advisors/:id` - Update advisor
- `GET /api/advisors/:id/stats` - Get advisor stats

### Feedback
- `POST /api/feedback` - Submit feedback (advisor only)
- `GET /api/feedback` - List all feedback (admin only)
- `GET /api/feedback/stats` - Feedback statistics

### Admin
- `GET /api/admin/dashboard` - Dashboard statistics
- `POST /api/admin/create` - Create admin

## Deployment

### Frontend (Vercel)
1. Connect repository to Vercel
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Add environment variables if needed

### Backend (Railway/Render)
1. Connect repository
2. Set build command: `npm run build`
3. Set start command: `npm run start`
4. Add PostgreSQL database
5. Set environment variables:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `FRONTEND_URL`

## License

MIT
