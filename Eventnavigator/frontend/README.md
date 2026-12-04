# EventNavigator — Frontend Architecture

The **EventNavigator** frontend is built with React.js (JavaScript), HTML5, CSS3, Vite, React Router DOM, Axios, Lucide React, and Canvas Confetti, implementing the finalized **ACADEMIC ATLAS** design system.

---

## 1. Visual Identity & Design Tokens

Concept: **ACADEMIC ATLAS**
- **Primary Background**: `#080D16` (Obsidian)
- **Secondary Background**: `#101927` (Midnight Slate)
- **Card Background**: `#162233`
- **Elevated Background**: `#1C2A3D`
- **Primary Accent Cyan**: `#35D6C2`
- **Secondary Accent Lime**: `#B8E879`
- **Headings Font**: Space Grotesk
- **Body Font**: Inter
- **Metadata Font**: IBM Plex Mono

---

## 2. Directory Structure

```
frontend/
  ├── public/
  │   └── favicon.svg           # Academic node SVG icon
  ├── src/
  │   ├── assets/               # Branding and visuals
  │   ├── components/
  │   │   ├── common/           # Navbar, Footer, StatusBadge, Modal, Spinner, etc.
  │   │   ├── events/           # EventCard, EventFilters, NetworkVisual
  │   │   └── layout/           # PublicLayout, DashboardLayout
  │   ├── context/
  │   │   ├── AuthContext.jsx   # Authentication state, session sync, RBAC roles
  │   │   └── NotificationContext.jsx # Alerts, toasts, real-time unread counts
  │   ├── pages/
  │   │   ├── public/           # LandingPage, DiscoverEventsPage, EventDetailsPage
  │   │   ├── auth/             # LoginPage, RegisterStudentPage, RegisterOrganizerPage
  │   │   ├── student/          # StudentDashboard, MyRegistrationsPage, StudentCertificatesPage
  │   │   ├── organizer/        # OrganizerDashboard, MyEventsPage, CreateEventPage, ParticipantManagementPage
  │   │   └── admin/            # AdminDashboard, EventApprovalsPage, AdminEventsPage, AdminUsersPage
  │   ├── routes/
  │   │   └── ProtectedRoute.jsx # Role-based route guard
  │   ├── services/             # Axios API service clients
  │   ├── styles/               # CSS Design tokens and global stylesheets
  │   ├── App.jsx               # Route tree definition
  │   └── main.jsx              # React DOM mounting
  ├── index.html
  ├── vite.config.js
  └── package.json
```

---

## 3. Running Frontend

```bash
# Start Vite development server
npm run dev

# Build production bundle
npm run build
```
