# EventNavigator — Academic Event Discovery and Management Platform

[![MERN Stack](https://img.shields.io/badge/Stack-MERN%20(Mongo%20%7C%20Express%20%7C%20React%20%7C%20Node)-35D6C2?style=flat-square)](https://github.com)
[![Visual Concept](https://img.shields.io/badge/Concept-Academic%20Atlas-B8E879?style=flat-square)](https://github.com)
[![Workflows](https://img.shields.io/badge/Workflows%20Verified-28%2F28%20PASS-35D6C2?style=flat-square)](https://github.com)

**EventNavigator** is a centralized full-stack academic event discovery and management platform connecting students, colleges, universities, and event organizers.

The platform focuses **exclusively on academic and educational opportunities**: technical workshops, hackathons, symposiums, paper presentations, seminars, conferences, research colloquiums, and coding competitions.

---

## Visual Identity: Academic Atlas

EventNavigator uses the **Academic Atlas** dark theme:
- **Primary Background**: `#080D16`
- **Secondary Background**: `#101927`
- **Card Surface**: `#162233`
- **Elevated Surface**: `#1C2A3D`
- **Primary Accent Cyan**: `#35D6C2`
- **Secondary Accent Lime**: `#B8E879`
- **Typography**: `Space Grotesk` (headings), `Inter` (body), `IBM Plex Mono` (metadata & dates)

---

## Technology Stack

- **Frontend**: React 18 (JavaScript), Vite, React Router DOM v6, Axios, Lucide React, Canvas Confetti, CSS3 design tokens.
- **Backend**: Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, Morgan, Express Rate Limit.
- **Database**: MongoDB with Mongoose ODM (with `mongodb-memory-server` fallback in non-production environments when local MongoDB is not running).

---

## Role-Based Access Control (RBAC)

### 1. Guest (Public)
- Browse the landing page, academic categories, and featured upcoming events.
- Search and filter approved events by keyword, category, mode (`Online`, `Offline`, `Hybrid`), host institution, city, and fee type (`Free` / `Paid`).
- Inspect full event details, schedules, eligibility criteria, and published winners/results.
- Verify digital certificates publicly at `/verify-certificate` using a Certificate ID or Verification Code.

### 2. Student
- One-click registration with atomic capacity validation and duplicate prevention.
- Automatic waitlist placement when an event reaches capacity, with automatic promotion when a confirmed participant cancels.
- Track registrations (`Registered`, `Waitlisted`, `Attended`, `Cancelled`) and cancel seats or leave waitlists.
- View, verify, and print/save verified digital certificates as PDF.
- Receive targeted and broadcast notifications with per-user read tracking.
- Manage academic profile (institution, department, student ID, bio) and password.

### 3. Organizer
- Organizer Studio dashboard with event metrics and participant counts.
- Create and edit academic events (dates, registration window, venue/map link, online meeting link, capacity, fee, tags, and multi-slot schedule itinerary).
- Submitted events enter `Pending Approval` for admin review; rejected events display reviewer remarks and can be edited and resubmitted.
- Manage participant rosters: search, filter by status, mark attendance (`Present`, `Absent`, `Pending`), export rosters to CSV, broadcast announcements, publish official results/winners, and issue digital certificates (`Participation`, `Merit`, `Winner`, `Runner Up`, `Coordinator`).

### 4. Administrator
- Platform overview dashboard with user, institution, event, pending approval, and registration metrics.
- Event Approval Queue: inspect submissions and approve, reject, or suspend with compliance remarks.
- Global Events Catalog & Registrations Monitor.
- User Directory across all roles (`All`, `Organizers`, `Students`, `Admins`) with account activation/suspension toggles.
- Full CRUD management for Institutions and Academic Event Categories.

---

## Project Structure

```text
EventNavigator/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB connection & dev memory fallback
│   ├── controllers/                # Auth, Events, Registrations, Results, Certificates, Notifications, Admin, Institutions, Categories
│   ├── middleware/                 # JWT auth, RBAC authorization, centralized error handler
│   ├── models/                     # User, Institution, Category, Event, Registration, EventResult, Certificate, Notification
│   ├── routes/                     # REST API route definitions
│   ├── scripts/
│   │   ├── seed.js                 # Seeds 6 academic categories & initial admin account
│   │   ├── verify-workflows.js     # 28-step API end-to-end verification suite
│   │   └── run-and-test.js         # Starts server, waits for /api/health, and runs verification suite
│   ├── utils/                      # API response formatter, JWT helpers, regex/URL validators
│   ├── server.js                   # Express app & static frontend serving
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/             # Common UI, layouts (Public/Dashboard), EventCard, EventFilters, NetworkVisual
│   │   ├── context/                # AuthContext, NotificationContext
│   │   ├── pages/                  # public/, auth/, student/, organizer/, admin/
│   │   ├── routes/                 # ProtectedRoute
│   │   ├── services/               # Axios client & API service modules
│   │   ├── styles/                 # CSS design tokens, responsive grids & print styles
│   │   ├── App.jsx                 # Route tree
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18+ recommended)
- **npm** (v9+)
- **MongoDB** (local MongoDB instance or MongoDB Atlas URI; in development, an embedded in-memory MongoDB server starts automatically if local MongoDB is unavailable)

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/<your-username>/EventNavigator.git
cd EventNavigator
npm run install:all
```

### 2. Configure Environment Variables

Create `backend/.env` (from `backend/.env.example`):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/eventnavigator
JWT_SECRET=change_this_to_a_long_random_secret
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

Create `frontend/.env` (from `frontend/.env.example`):

```env
VITE_API_URL=/api
```

### 3. Seed Initial Data

Seeds the 6 core academic categories and the initial platform administrator account (`admin@eventnavigator.ac.in` / `Admin@12345`):

```bash
npm run seed
```

> Organizers and students can register directly through `/register/organizer` and `/register/student`.

---

## Running the Application

### Development Mode (Backend + Frontend Dev Server)

Run in two terminals from the project root:

```bash
# Terminal 1: Start Express API (http://localhost:5000)
npm run dev:backend

# Terminal 2: Start Vite Dev Server (http://localhost:5173)
npm run start:frontend
```

Open `http://localhost:5173` in your browser. Vite proxies `/api` requests to `http://localhost:5000`.

### Production Mode (Single Server)

```bash
# Build frontend bundle into frontend/dist
npm run build:frontend

# Start backend (serves both /api and frontend/dist)
npm run start:backend
```

Open `http://localhost:5000` in your browser.

---

## Verification & Testing

Run the automated 28-step end-to-end backend workflow verification suite (boots the server, waits for `/api/health`, runs all workflow and regression checks, and shuts down cleanly):

```bash
node backend/scripts/run-and-test.js
```

Or run `npm run test:workflows` if the backend server is already running on port `5000`.

### Test Coverage Summary
- **System Health & Discovery**: health check, approved & featured events, keyword search, mode filtering.
- **Authentication & RBAC**: admin/organizer/student login, `401` unauthenticated guard, `403` role guard, duplicate registration `409`.
- **Event Lifecycle**: organizer submission (`Pending Approval`), admin approval, student seat reservation, duplicate registration `409`.
- **Participant Operations**: roster retrieval, attendance marking, authenticated CSV export.
- **Results, Certificates & Verification**: result publishing, certificate generation, student retrieval, public verification (`/api/certificates/verify/:code`).
- **Notifications & Admin Search**: notification delivery, per-user authorization boundary, admin event search by organizer name, profile persistence.

---

## Core API Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/health` | API health check | Public |
| `POST` | `/api/auth/register/student` | Register student account | Public |
| `POST` | `/api/auth/register/organizer` | Register organizer account | Public |
| `POST` | `/api/auth/login` | Authenticate and receive JWT | Public |
| `GET` | `/api/auth/me` | Get current user profile | Authenticated |
| `PUT` | `/api/auth/profile` | Update user profile | Authenticated |
| `PUT` | `/api/auth/password` | Change password | Authenticated |
| `GET` | `/api/events` | Search & filter approved events | Public |
| `GET` | `/api/events/featured` | Featured upcoming events | Public |
| `GET` | `/api/events/:identifier` | Get event by slug or ID | Public / Optional Auth |
| `POST` | `/api/events` | Submit new event | Organizer / Admin |
| `PUT` | `/api/events/:id` | Update event | Owner Organizer / Admin |
| `DELETE` | `/api/events/:id` | Delete event and related records | Owner Organizer / Admin |
| `POST` | `/api/registrations/register` | Register or join waitlist | Student |
| `PUT` | `/api/registrations/cancel/:registrationId` | Cancel registration & promote waitlist | Student |
| `GET` | `/api/registrations/my-registrations` | List student registrations | Student |
| `GET` | `/api/registrations/event/:eventId/participants` | List event participants | Owner Organizer / Admin |
| `GET` | `/api/registrations/event/:eventId/export` | Export participant roster CSV | Owner Organizer / Admin |
| `PUT` | `/api/registrations/:registrationId/attendance` | Update attendance status | Owner Organizer / Admin |
| `POST` | `/api/results/event/:eventId` | Publish event results & winners | Owner Organizer / Admin |
| `GET` | `/api/results/event/:eventId` | View published event results | Public |
| `POST` | `/api/certificates/issue/event/:eventId` | Issue certificates for event | Owner Organizer / Admin |
| `GET` | `/api/certificates/my` | List student certificates | Student |
| `GET` | `/api/certificates/verify/:code` | Public certificate verification | Public |
| `GET` | `/api/notifications/my` | Get user notifications & unread count | Authenticated |
| `PUT` | `/api/notifications/mark-all-read` | Mark all notifications read | Authenticated |
| `PUT` | `/api/notifications/:id/read` | Mark single notification read | Authenticated |
| `POST` | `/api/notifications/broadcast` | Broadcast update to event participants | Owner Organizer / Admin |
| `GET` | `/api/admin/stats` | Platform metrics | Admin |
| `PUT` | `/api/admin/events/:eventId/review` | Approve, reject, or suspend event | Admin |
| `GET` | `/api/admin/users` | List & filter users by role | Admin |
| `PUT` | `/api/admin/users/:userId/toggle-status` | Activate or suspend user | Admin |

---

## License

MIT
