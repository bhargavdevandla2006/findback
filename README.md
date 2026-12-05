# FindBack — Smart Lost & Found Platform

FindBack is a full-stack Lost & Found web application built for colleges and communities. Users can report lost or found items, upload photo evidence, search and filter listings, inspect deterministic possible-match suggestions, submit private ownership verification claims, chat in real time, and track recovery analytics.

---

## Tech Stack

- **Frontend:** React.js (JavaScript), Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide Icons, Socket.IO Client
- **Backend:** Node.js, Express.js, REST API, JWT, bcrypt, Multer + Cloudinary (with local upload fallback), Socket.IO, Nodemailer
- **Database:** PostgreSQL on Supabase (`pg` with parameterized SQL queries & ACID transactions)

---

## Pages Implemented

1. Landing Page (`/`)
2. Login (`/login`)
3. Register (`/register`)
4. User Dashboard (`/dashboard`) — with Recharts analytics
5. Browse Items (`/browse`) — search, filters, sorting, pagination
6. Item Details (`/items/:id`) — Possible Match Engine + Claim Verification
7. Report Lost Item (`/report-lost`)
8. Report Found Item (`/report-found`)
9. My Reports (`/my-reports`) — edit, status update, delete
10. My Claims (`/my-claims`) — submitted claims & claims to review
11. Notifications & Messages (`/notifications`) — real-time Socket.IO alerts + chat
12. Profile (`/profile`)
13. Admin Dashboard (`/admin`) — user, item, claim, category & analytics management

---

## Quick Local Setup

### 1. Configure PostgreSQL
Create a Supabase project and set `DATABASE_URL` in `backend/.env` to the PostgreSQL connection string from **Project Settings → Database**. Use the SSL setting shown in `.env.example`. The backend connects directly to PostgreSQL, so it does not use Supabase's publishable or secret API keys.

### 2. Backend Setup
```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run db:init
npm run db:seed
npm run dev
```

`npm run db:init` applies `backend/src/database/schema.sql`; `npm run db:seed` inserts demo data. The schema and seed scripts use PostgreSQL syntax.

Demo accounts (password: `Password@123`):
- **Student:** `aarav.student@findback.edu`
- **Finder:** `jordan.finder@findback.edu`
- **Admin:** `admin@findback.edu`

### 3. Frontend Setup
```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open **http://localhost:5173** (or the port printed by Vite).

## Production Deployment

Deploy `frontend/` to Vercel. The public `frontend/.env.production` configures the production API and Socket.IO URLs and is included in Git; update it if the backend domain changes, or set `VITE_API_URL` (including `/api`) and `VITE_SOCKET_URL` in the Vercel project environment. The Vercel rewrite proxies `/api/*` requests to the Render backend as a fallback.

Deploy `backend/` as a persistent Render web service using `npm start`. Configure its environment variables from `backend/.env.example`; the deployed frontend origin is included in the backend CORS allowlist. If you use a custom frontend domain, add it to `CLIENT_URL`. Keep the backend on a persistent host: Vercel functions do not support this app's persistent Socket.IO server. Configure Cloudinary for uploads because files written to a Vercel function's local filesystem are not persistent.
