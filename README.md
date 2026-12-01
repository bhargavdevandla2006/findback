# FindBack — Smart Lost & Found Platform

FindBack is a full-stack Lost & Found web application built for colleges and communities. Users can report lost or found items, upload photo evidence, search and filter listings, inspect deterministic possible-match suggestions, submit private ownership verification claims, chat in real time, and track recovery analytics.

---

## Tech Stack

- **Frontend:** React.js (JavaScript), Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide Icons, Socket.IO Client
- **Backend:** Node.js, Express.js, REST API, JWT, bcrypt, Multer + Cloudinary (with local upload fallback), Socket.IO, Nodemailer
- **Database:** MySQL 8 (`mysql2` with parameterized raw SQL queries & ACID transactions)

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

### 1. Start MySQL
Ensure MySQL 8.x is running on `127.0.0.1:3306` (or via `docker compose up -d`).

### 2. Backend Setup
```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run db:init
npm run db:seed
npm run dev
```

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
