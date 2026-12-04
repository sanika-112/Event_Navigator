# EventNavigator — Backend Service Architecture

The **EventNavigator** backend is built on Node.js, Express.js, MongoDB, and Mongoose, providing a RESTful API and role-based access control (RBAC) engine for academic events discovery and management.

---

## 1. Directory Structure

```
backend/
  ├── config/
  │   └── db.js                 # MongoDB connection & embedded server fallback
  ├── controllers/
  │   ├── authController.js     # User registration, login, profile, password
  │   ├── eventController.js    # Event discovery, filtering, CRUD
  │   ├── institutionController.js # Multi-institution directory & management
  │   ├── categoryController.js # Academic category taxonomy
  │   ├── registrationController.js # Enrollments, waitlists, CSV export, attendance
  │   ├── notificationController.js # Targeted notifications & broadcasts
  │   ├── resultController.js   # Valedictory results & winner announcements
  │   ├── certificateController.js # Digital certificates & public verification
  │   └── adminController.js    # Platform metrics, user toggle, event approvals
  ├── middleware/
  │   ├── auth.js               # JWT bearer token authentication & optional auth
  │   ├── rbac.js               # Role-based authorization middleware
  │   └── errorHandler.js       # Centralized error handler
  ├── models/
  │   ├── User.js               # User accounts (Admin, Organizer, Student)
  │   ├── Institution.js        # Colleges, universities & technical institutes
  │   ├── Category.js           # Academic tracks (Hackathons, Workshops, etc.)
  │   ├── Event.js              # Full event specifications, dates, and schedules
  │   ├── Registration.js       # Enrollment records with unique compound index
  │   ├── Notification.js       # Real-time event announcements and alerts
  │   ├── EventResult.js        # Concluded event summaries and winner podiums
  │   └── Certificate.js        # Digital certificates with verification codes
  ├── routes/                   # Express route definitions
  ├── scripts/
  │   ├── seed.js               # Database seeding script with realistic data
  │   └── verify-workflows.js   # 25-step automated workflow test suite
  ├── server.js                 # Express application & server entry point
  ├── .env.example              # Environment variables template
  └── package.json
```

---

## 2. Environment Variables

Create `.env` in the `backend/` directory:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/eventnavigator
JWT_SECRET=eventnavigator_academic_atlas_super_secret_jwt_2026
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

---

## 3. Database Connection & Memory Fallback

The backend connects to MongoDB via Mongoose. If a local MongoDB service is running, it connects directly. If unavailable, it gracefully initializes an embedded `mongodb-memory-server` in development mode, ensuring zero setup friction.

---

## 4. Seeding & Verification

```bash
# Seed realistic colleges, categories, events, users, and results
npm run seed

# Run automated workflow verification test suite
node scripts/verify-workflows.js
```

---

## 5. API Endpoints Overview

| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/auth/register/student` | Register student account | Public |
| `POST` | `/api/auth/register/organizer` | Register organizer account | Public |
| `POST` | `/api/auth/login` | Login and receive JWT | Public |
| `GET` | `/api/auth/me` | Current user profile | Authenticated |
| `GET` | `/api/events` | Filter and discover approved events | Public |
| `GET` | `/api/events/featured` | Curated upcoming events for landing hero | Public |
| `GET` | `/api/events/:identifier` | Event details by slug or ID | Public / Auth |
| `POST` | `/api/events` | Submit new event (Pending Approval) | Organizer / Admin |
| `POST` | `/api/registrations/register` | Register student for event | Student |
| `PUT` | `/api/registrations/cancel/:id`| Cancel registration | Student |
| `GET` | `/api/registrations/event/:id/participants` | View enrolled participants | Organizer / Admin |
| `GET` | `/api/registrations/event/:id/export` | Download participant roster CSV | Organizer / Admin |
| `PUT` | `/api/registrations/:id/attendance` | Mark student attendance | Organizer / Admin |
| `POST` | `/api/results/event/:id` | Publish results & winners | Organizer / Admin |
| `GET` | `/api/certificates/verify/:code` | Public certificate verification | Public |
| `GET` | `/api/admin/stats` | Platform metrics & analytics | Admin |
| `PUT` | `/api/admin/events/:id/review` | Approve or reject event submission | Admin |
| `PUT` | `/api/admin/users/:id/toggle-status` | Suspend or activate user | Admin |
