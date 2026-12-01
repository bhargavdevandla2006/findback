# FindBack — Architecture, Database, API & Development Plan

## 1. System Architecture

FindBack follows a decoupled **3-tier client–server architecture**:

```text
+-------------------------------------------------------------------+
|                        Frontend (React + Vite)                    |
|  - React Router v7 (Public + Protected + Role-based routes)       |
|  - AuthContext & SocketContext (JWT + real-time notifications)    |
|  - Axios service layer (interceptors for JWT & error handling)    |
|  - Tailwind CSS design system (Navy, White, Subtle Blue accents)  |
|  - Recharts (Analytics & recovery trend charts)                   |
+----------------------------------+--------------------------------+
                                   | HTTP/REST (JSON + Multipart)
                                   | WebSocket (Socket.IO)
                                   v
+-------------------------------------------------------------------+
|                   Backend (Node.js + Express.js)                  |
|  - Routes & Input Validators                                      |
|  - Middleware: JWT Auth, Role Guard (RBAC), Multer Upload, Error  |
|  - Controllers -> Services (Matching Engine, Email, Cloudinary)   |
|  - Socket.IO Server (Room-per-user real-time notifications/chat)  |
+----------------------------------+--------------------------------+
                                   | Parameterized Raw SQL (mysql2/promise)
                                   v
+-------------------------------------------------------------------+
|                        Database (MySQL 8.x)                       |
|  - Normalized relational schema (3NF) with FK constraints         |
|  - Composite indexes for search, filtering, and match scoring     |
|  - ACID Transactions for claim approval + item status updates     |
+-------------------------------------------------------------------+
```

### Core Design Decisions
1. **Raw SQL with `mysql2/promise`**: No ORM (no Prisma/Sequelize). Connection pool configured in `backend/src/config/db.js`, using parameterized `?` placeholders everywhere to prevent SQL injection, and explicit `connection.beginTransaction()` / `commit()` / `rollback()` for atomic claim approvals.
2. **Deterministic Smart Matching Engine (Zero Paid AI)**: Implemented in pure JavaScript (`backend/src/services/matchingService.js`). Scores opposite-type items (`lost` <-> `found`) across four weighted signals:
   - **Category match (30 pts)**
   - **Description & title keyword overlap (35 pts)** — tokenized, stopword-filtered Jaccard/overlap score
   - **Location proximity / match (20 pts)** — exact & token-level campus/community zone match
   - **Date proximity (15 pts)** — temporal decay window between `date_occurred` values
   Returns top candidate matches with percentage score and human-readable match reasons.
3. **Role-Based Access Control (RBAC)**:
   - `student`: Can report lost/found items, search listings, edit/delete own items, submit claims, message on approved/active claim threads.
   - `finder`: Can manage found-item reports, post verification questions, and review/approve/reject claims on items they reported.
   - `admin`: Seeded/provisioned securely (never via public `/register`). Full management over users, items, claims, categories, and platform analytics.

---

## 2. MySQL Database Schema Plan

All tables include `created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP` and `updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` (where mutable), proper primary keys, foreign keys, and indexes.

### Tables

1. **`users`**
   - `id` `INT UNSIGNED AUTO_INCREMENT PRIMARY KEY`
   - `full_name` `VARCHAR(120) NOT NULL`
   - `email` `VARCHAR(191) NOT NULL UNIQUE`
   - `password_hash` `VARCHAR(255) NOT NULL`
   - `role` `ENUM('student', 'finder', 'admin') NOT NULL DEFAULT 'student'`
   - `phone` `VARCHAR(30) NULL`
   - `department_or_community` `VARCHAR(120) NULL`
   - `avatar_url` `VARCHAR(500) NULL`
   - `is_active` `TINYINT(1) NOT NULL DEFAULT 1`
   - `created_at`, `updated_at`
   - Indexes: `idx_users_role (role)`, `idx_users_active (is_active)`

2. **`categories`**
   - `id` `INT UNSIGNED AUTO_INCREMENT PRIMARY KEY`
   - `name` `VARCHAR(80) NOT NULL UNIQUE`
   - `slug` `VARCHAR(90) NOT NULL UNIQUE`
   - `description` `VARCHAR(255) NULL`
   - `icon` `VARCHAR(50) NULL`
   - `created_at`, `updated_at`

3. **`items`**
   - `id` `INT UNSIGNED AUTO_INCREMENT PRIMARY KEY`
   - `user_id` `INT UNSIGNED NOT NULL` -> FK `users(id) ON DELETE CASCADE`
   - `category_id` `INT UNSIGNED NOT NULL` -> FK `categories(id) ON DELETE RESTRICT`
   - `type` `ENUM('lost', 'found') NOT NULL`
   - `title` `VARCHAR(160) NOT NULL`
   - `description` `TEXT NOT NULL`
   - `location` `VARCHAR(160) NOT NULL`
   - `date_occurred` `DATE NOT NULL`
   - `image_url` `VARCHAR(500) NULL`
   - `image_public_id` `VARCHAR(255) NULL`
   - `verification_question` `VARCHAR(255) NULL` (private prompt for found items; never exposed publicly on list view)
   - `status` `ENUM('open', 'matched', 'claimed', 'returned', 'closed') NOT NULL DEFAULT 'open'`
   - `created_at`, `updated_at`
   - Indexes: `idx_items_type_status (type, status)`, `idx_items_category (category_id)`, `idx_items_location (location)`, `idx_items_date (date_occurred)`, `idx_items_user (user_id)`, `FULLTEXT idx_items_search (title, description, location)`

4. **`claims`**
   - `id` `INT UNSIGNED AUTO_INCREMENT PRIMARY KEY`
   - `item_id` `INT UNSIGNED NOT NULL` -> FK `items(id) ON DELETE CASCADE`
   - `claimant_id` `INT UNSIGNED NOT NULL` -> FK `users(id) ON DELETE CASCADE`
   - `verification_answer` `TEXT NOT NULL` (visible only to claimant, item owner/finder, and admin)
   - `proof_notes` `TEXT NULL`
   - `status` `ENUM('pending', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending'`
   - `reviewed_by` `INT UNSIGNED NULL` -> FK `users(id) ON DELETE SET NULL`
   - `reviewer_notes` `VARCHAR(500) NULL`
   - `reviewed_at` `TIMESTAMP NULL`
   - `created_at`, `updated_at`
   - Constraints: `UNIQUE KEY uq_claim_item_claimant (item_id, claimant_id)`
   - Indexes: `idx_claims_status (status)`, `idx_claims_claimant (claimant_id)`

5. **`notifications`**
   - `id` `INT UNSIGNED AUTO_INCREMENT PRIMARY KEY`
   - `user_id` `INT UNSIGNED NOT NULL` -> FK `users(id) ON DELETE CASCADE`
   - `type` `ENUM('claim_received', 'claim_approved', 'claim_rejected', 'possible_match', 'new_message', 'system') NOT NULL`
   - `title` `VARCHAR(160) NOT NULL`
   - `message` `VARCHAR(500) NOT NULL`
   - `reference_type` `ENUM('item', 'claim', 'conversation') NULL`
   - `reference_id` `INT UNSIGNED NULL`
   - `is_read` `TINYINT(1) NOT NULL DEFAULT 0`
   - `created_at` `TIMESTAMP DEFAULT CURRENT_TIMESTAMP`
   - Indexes: `idx_notifications_user_read (user_id, is_read, created_at)`

6. **`conversations`**
   - `id` `INT UNSIGNED AUTO_INCREMENT PRIMARY KEY`
   - `item_id` `INT UNSIGNED NOT NULL` -> FK `items(id) ON DELETE CASCADE`
   - `claim_id` `INT UNSIGNED NULL` -> FK `claims(id) ON DELETE SET NULL`
   - `initiator_id` `INT UNSIGNED NOT NULL` -> FK `users(id) ON DELETE CASCADE`
   - `recipient_id` `INT UNSIGNED NOT NULL` -> FK `users(id) ON DELETE CASCADE`
   - `created_at`, `updated_at`
   - Constraints: `UNIQUE KEY uq_conversation_item_users (item_id, initiator_id, recipient_id)`

7. **`messages`**
   - `id` `INT UNSIGNED AUTO_INCREMENT PRIMARY KEY`
   - `conversation_id` `INT UNSIGNED NOT NULL` -> FK `conversations(id) ON DELETE CASCADE`
   - `sender_id` `INT UNSIGNED NOT NULL` -> FK `users(id) ON DELETE CASCADE`
   - `body` `TEXT NOT NULL`
   - `is_read` `TINYINT(1) NOT NULL DEFAULT 0`
   - `created_at` `TIMESTAMP DEFAULT CURRENT_TIMESTAMP`
   - Indexes: `idx_messages_conv_created (conversation_id, created_at)`

---

## 3. REST API Endpoint Plan

Base prefix: `/api`

### Health & Meta
- `GET /api/health` — Server + MySQL connection status

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register `student` or `finder` (blocks `admin`)
- `POST /api/auth/login` — Authenticate and return JWT + sanitized user profile
- `GET /api/auth/me` — Get current authenticated user profile
- `PUT /api/auth/profile` — Update own name, phone, department, or avatar
- `PUT /api/auth/password` — Change password with current password check

### Categories (`/api/categories`)
- `GET /api/categories` — List all active categories
- `POST /api/categories` — Create category (`admin`)
- `PUT /api/categories/:id` — Update category (`admin`)
- `DELETE /api/categories/:id` — Delete unused category (`admin`)

### Items (`/api/items`)
- `GET /api/items` — List/search items with query params: `q`, `type`, `category`, `location`, `status`, `sort`, `page`, `limit`
- `GET /api/items/my` — List items reported by logged-in user
- `GET /api/items/:id` — Get full item detail (masks private verification details appropriately)
- `GET /api/items/:id/matches` — Run JavaScript matching engine against opposite-type items
- `POST /api/items` — Report lost or found item (multipart/form-data via Multer + Cloudinary)
- `PUT /api/items/:id` — Edit own item (or `admin`)
- `PATCH /api/items/:id/status` — Update item lifecycle status (owner or `admin`)
- `DELETE /api/items/:id` — Delete own item (or `admin`)

### Claims (`/api/claims`)
- `POST /api/claims` — Submit ownership claim with private `verification_answer`
- `GET /api/claims/my` — Claims submitted by current user
- `GET /api/claims/received` — Claims received on current user's reported items
- `GET /api/claims/item/:itemId` — Claims for a specific item (item owner/finder or `admin` only)
- `PATCH /api/claims/:id/review` — Approve or reject claim inside a MySQL transaction (updates claim status, updates item status to `claimed`/`returned` when approved, creates notification, triggers email + Socket.IO event)

### Notifications (`/api/notifications`)
- `GET /api/notifications` — Paginated notification history + unread count
- `PATCH /api/notifications/:id/read` — Mark single notification read
- `PATCH /api/notifications/read-all` — Mark all notifications read

### Messaging (`/api/conversations`)
- `GET /api/conversations` — List user's active conversations with last message
- `POST /api/conversations` — Create or retrieve conversation for an item/claim
- `GET /api/conversations/:id/messages` — Fetch conversation message history
- `POST /api/conversations/:id/messages` — Send message (persists to MySQL + emits via Socket.IO)

### Dashboard & Admin (`/api/dashboard`, `/api/admin`)
- `GET /api/dashboard/stats` — Personal + community summary metrics and Recharts time-series
- `GET /api/admin/analytics` — Platform-wide KPIs, category distribution, monthly lost vs returned trends (`admin`)
- `GET /api/admin/users` — List/filter users (`admin`)
- `PATCH /api/admin/users/:id/status` — Activate/deactivate user (`admin`)
- `PATCH /api/admin/users/:id/role` — Update user role (`admin`)
- `GET /api/admin/claims` — View/filter all claims across platform (`admin`)

---

## 4. Phased Delivery Roadmap

- **Phase 1**: Project setup, frontend design system, layouts, and Landing Page *(Current Phase)*
- **Phase 2**: MySQL database `schema.sql`, seed data, Express server, config, health endpoint
- **Phase 3**: Authentication (JWT, bcrypt, Register/Login pages, AuthContext, RBAC middleware)
- **Phase 4**: Item management (Report Lost/Found, Multer + Cloudinary, My Reports, Item Details)
- **Phase 5**: Search, filtering, sorting, pagination & Browse Items page
- **Phase 6**: Claim verification workflow & JavaScript Possible Match Engine
- **Phase 7**: Real-time Socket.IO notifications, Nodemailer emails, Notification center & Messaging
- **Phase 8**: User Dashboard & Admin Dashboard (Recharts analytics, user/claim/category management) & verification tests
- **Phase 9**: Deployment configuration, security audit, and final README documentation
