# EventNavigator

**EventNavigator** is a full-stack academic event discovery and management platform built using the MERN stack. It helps students discover academic opportunities across colleges and universities, while allowing organizers to publish and manage events and administrators to oversee platform activities.

The platform focuses on academic and educational events such as hackathons, technical workshops, seminars, competitions, conferences, symposiums, and research events.

## Features

### 1. Public Event Discovery
- Browse approved academic events.
- Search and filter events.
- View event details, dates, categories, institutions, and event modes.
- Explore featured events and academic categories.
- Verify certificates using a verification code.

### 2. Authentication and Authorization
- Student and organizer registration.
- Secure login using JWT authentication.
- Password hashing using bcrypt.
- Protected routes.
- Role-based access control.
- Profile and password management.

### 3. Student Module
- Student dashboard and profile.
- Browse academic events.
- Register for events.
- View and cancel registrations.
- Track registration status.
- View notifications.
- View certificates and participation details.

### 4. Organizer Module
- Organizer dashboard.
- Create, edit, and manage events.
- Submit events for administrator approval.
- View registered participants.
- Export participant information as CSV.
- Manage attendance.
- Publish event results and winners.
- Send event-related notifications.

### 5. Admin Module
- Platform dashboard and statistics.
- Review, approve, or reject event submissions.
- Manage users.
- Manage institutions.
- Manage event categories.
- Monitor events and registrations.

### 6. Additional Features
- Institution directory.
- Academic event categories.
- Notifications with read/unread status.
- Event results and winner announcements.
- Certificate issuance and verification.
- Responsive interface for desktop, tablet, and mobile.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3 |
| Build Tool | Vite |
| Routing | React Router DOM |
| API Communication | Axios |
| Icons | Lucide React |
| Animations | Framer Motion |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT |
| Password Security | bcryptjs |
| Security | Helmet, CORS, Express Rate Limit |

## Project Structure

```text
EventNavigator/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── auth/
│   │   │   ├── organizer/
│   │   │   ├── public/
│   │   │   └── student/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
├── package.json
└── README.md
```

## Prerequisites

Install the following before running the project:

1. Node.js
2. npm
3. MongoDB Community Server or MongoDB Atlas
4. MongoDB Compass (optional)
5. Git

Check Node.js and npm installation:

```bash
node --version
npm --version
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd EventNavigator
```

### 2. Install Dependencies

From the project root:

```bash
npm run install:all
```

If using Windows PowerShell:

```powershell
npm.cmd run install:all
```

### 3. Configure Backend Environment Variables

Create a `.env` file inside the backend folder using `.env.example`.

Example:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/eventnavigator
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

Use your own secure JWT secret.

### 4. Configure Frontend Environment Variables

Create a `.env` file inside the frontend folder.

```env
VITE_API_URL=/api
```

The Vite development server proxies API requests to the backend.

## Running the Application

Run the backend and frontend in separate terminals.

### Backend

```bash
cd backend
npm install
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

Open the frontend URL in your browser.

## Database Configuration

EventNavigator uses MongoDB with Mongoose.

Default local MongoDB connection:

```text
mongodb://127.0.0.1:27017/eventnavigator
```

To view the database:

1. Open MongoDB Compass.
2. Connect using `mongodb://127.0.0.1:27017/`.
3. Select the `eventnavigator` database.
4. Explore the available collections.

The project also supports MongoDB Atlas through the `MONGODB_URI` environment variable.

**Note:** In development mode, if the configured MongoDB connection fails, the backend may fall back to an embedded in-memory database. Data stored in memory is temporary and may disappear when the backend stops. Check the backend terminal logs to confirm which database is connected.

### Database Seeding

The project includes a seed script:

```bash
npm run seed
```

**Warning:** The current seed script deletes existing collection records before inserting initial data. Run it only against a disposable development database. Review `backend/scripts/seed.js` for the initial development administrator account details.

## User Roles

| Role | Permissions |
|---|---|
| Guest | Browse public events, view event details and published results, verify certificates |
| Student | Manage profile, register for events, view registrations, notifications and certificates |
| Organizer | Create and manage events, view participants, manage attendance and publish results |
| Admin | Manage users, institutions, categories, events, approvals and registrations |

## Main Application Routes

| Route | Description |
|---|---|
| `/` | Landing Page |
| `/discover` | Discover Events |
| `/events/:slug` | Event Details |
| `/verify-certificate` | Certificate Verification |
| `/login` | Login |
| `/register/student` | Student Registration |
| `/register/organizer` | Organizer Registration |
| `/student` | Student Dashboard |
| `/student/registrations` | My Registrations |
| `/student/certificates` | My Certificates |
| `/student/profile` | Student Profile |
| `/organizer` | Organizer Dashboard |
| `/organizer/events` | Manage Events |
| `/organizer/events/new` | Create Event |
| `/admin` | Admin Dashboard |
| `/admin/approvals` | Event Approvals |
| `/admin/events` | Event Management |
| `/admin/users` | User Management |
| `/admin/institutions` | Institution Management |
| `/admin/categories` | Category Management |
| `/admin/registrations` | Registration Monitoring |

## API Overview

All backend API endpoints are prefixed with `/api`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/auth/register/student` | Student registration |
| POST | `/api/auth/register/organizer` | Organizer registration |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Current user details |
| PUT | `/api/auth/profile` | Update profile |
| PUT | `/api/auth/password` | Change password |
| GET | `/api/institutions` | List institutions |
| GET | `/api/categories` | List categories |
| GET | `/api/events` | Discover events |
| GET | `/api/events/featured` | Featured events |
| POST | `/api/events` | Create event |
| PUT | `/api/events/:id` | Update event |
| DELETE | `/api/events/:id` | Delete event |
| POST | `/api/registrations/register` | Register for event |
| PUT | `/api/registrations/cancel/:registrationId` | Cancel registration |
| GET | `/api/registrations/my-registrations` | View registrations |
| GET | `/api/registrations/event/:eventId/participants` | View participants |
| GET | `/api/registrations/event/:eventId/export` | Export participants |
| PUT | `/api/registrations/:registrationId/attendance` | Update attendance |
| GET | `/api/notifications/my` | View notifications |
| PUT | `/api/notifications/mark-all-read` | Mark all as read |
| POST | `/api/notifications/broadcast` | Send notification |
| POST | `/api/results/event/:eventId` | Publish event results |
| GET | `/api/results/event/:eventId` | View event results |
| GET | `/api/certificates/my` | View certificates |
| POST | `/api/certificates/issue/event/:eventId` | Issue certificates |
| GET | `/api/certificates/verify/:code` | Verify certificate |
| GET | `/api/admin/stats` | Admin statistics |
| GET | `/api/admin/events` | Admin event list |
| PUT | `/api/admin/events/:eventId/review` | Approve or reject event |
| GET | `/api/admin/users` | View users |
| PUT | `/api/admin/users/:userId/toggle-status` | Update user status |
| GET | `/api/admin/registrations` | View registrations |

For exact request and response formats, refer to the backend route and controller files.

## Testing

The project includes backend workflow verification scripts.

Run:

```bash
npm run test:workflows
```

This executes:

```bash
cd backend
node scripts/verify-workflows.js
```

Recommended testing tools:

- **Postman:** Test REST APIs, authentication and validation.
- **MongoDB Compass:** Inspect database records and collections.
- **Chrome DevTools:** Inspect console errors, network requests and responsive layouts.
- **Playwright:** Automate browser testing.

Test the application using separate student, organizer and admin accounts.

Use a disposable development database for destructive testing and database seeding.

## Academic Atlas Design System

EventNavigator follows the **Academic Atlas** visual identity.

### Color Palette

| Color | Hex Code |
|---|---|
| Obsidian Background | `#080D16` |
| Midnight Background | `#101927` |
| Card Background | `#162233` |
| Elevated Background | `#1C2A3D` |
| Signal Cyan | `#35D6C2` |
| Atlas Lime | `#B8E879` |
| Primary Text | `#EDF3F8` |
| Secondary Text | `#94A3B8` |
| Muted Text | `#64748B` |

### Typography

- Space Grotesk – Headings
- Inter – Body Text
- IBM Plex Mono – Metadata and Labels

### Design Concept

The Academic Atlas design represents a connected academic opportunity network.

It uses:
- Dark professional interface.
- Connected network-inspired graphics.
- Subtle animations.
- Cyan and lime highlights.
- Editorial-style event cards.
- Consistent layouts and responsive components.

## Security Notes

- Never commit `.env` files.
- Do not expose MongoDB connection strings or JWT secrets.
- Use strong passwords and secure JWT secrets.
- Store passwords using bcrypt hashing.
- Protect backend APIs using authentication and role-based authorization.
- Validate user inputs and file uploads.
- Use HTTPS in production.
- Do not use development credentials in production.
- Keep database access restricted.

## Troubleshooting

### MongoDB Connection Error
- Check whether MongoDB is running.
- Verify `MONGODB_URI` in `backend/.env`.
- Check backend terminal logs.

### Frontend Cannot Connect to Backend
- Confirm backend is running on port 5000.
- Confirm frontend is running on port 5173.
- Check the Vite proxy configuration.
- Verify `VITE_API_URL=/api`.

### Login Problems
- Verify the login API response.
- Check JWT generation and storage.
- Inspect browser Network and Console tabs.
- Verify the account role and status.

### Port Already in Use
Stop the process using the port or configure a different port in the environment settings.

### npm Execution Policy Error on Windows
Use `npm.cmd` instead of `npm` in PowerShell.

## Future Enhancements

Potential future improvements include:

- Email notifications and reminders.
- Calendar integration.
- Personalized academic event recommendations.
- QR-based attendance management.
- Automated certificate PDF generation.
- Advanced organizer analytics.
- Institution verification workflows.
- Automated unit, integration and end-to-end testing.
- Deployment pipeline and monitoring.

## License

This project currently declares the MIT License in the root `package.json`. Add a `LICENSE` file if you intend to distribute the project under that license.

---

**EventNavigator – Discover. Connect. Grow.**
