import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

// Layouts
import PublicLayout from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import ScrollToTop from './components/common/ScrollToTop';

// Public & Auth Pages
import LandingPage from './pages/public/LandingPage';
import DiscoverEventsPage from './pages/public/DiscoverEventsPage';
import EventDetailsPage from './pages/public/EventDetailsPage';
import VerifyCertificatePage from './pages/public/VerifyCertificatePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterStudentPage from './pages/auth/RegisterStudentPage';
import RegisterOrganizerPage from './pages/auth/RegisterOrganizerPage';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import MyRegistrationsPage from './pages/student/MyRegistrationsPage';
import StudentCertificatesPage from './pages/student/StudentCertificatesPage';
import StudentProfilePage from './pages/student/StudentProfilePage';

// Organizer Pages
import OrganizerDashboard from './pages/organizer/OrganizerDashboard';
import MyEventsPage from './pages/organizer/MyEventsPage';
import CreateEventPage from './pages/organizer/CreateEventPage';
import EditEventPage from './pages/organizer/EditEventPage';
import ParticipantManagementPage from './pages/organizer/ParticipantManagementPage';
import PublishResultsPage from './pages/organizer/PublishResultsPage';
import OrganizerProfilePage from './pages/organizer/OrganizerProfilePage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import EventApprovalsPage from './pages/admin/EventApprovalsPage';
import AdminEventsPage from './pages/admin/AdminEventsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminInstitutionsPage from './pages/admin/AdminInstitutionsPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminRegistrationsPage from './pages/admin/AdminRegistrationsPage';
import AdminProfilePage from './pages/admin/AdminProfilePage';

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <NotificationProvider>
          <Routes>
            {/* Public Layout Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/discover" element={<DiscoverEventsPage />} />
              <Route path="/events/:slug" element={<EventDetailsPage />} />
              <Route path="/verify-certificate" element={<VerifyCertificatePage />} />
              <Route path="/verify-certificate/:code" element={<VerifyCertificatePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register/student" element={<RegisterStudentPage />} />
              <Route path="/register/organizer" element={<RegisterOrganizerPage />} />
            </Route>

            {/* Student Protected Portal */}
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<StudentDashboard />} />
              <Route path="registrations" element={<MyRegistrationsPage />} />
              <Route path="certificates" element={<StudentCertificatesPage />} />
              <Route path="profile" element={<StudentProfilePage />} />
            </Route>

            {/* Organizer Protected Portal */}
            <Route
              path="/organizer"
              element={
                <ProtectedRoute allowedRoles={['organizer', 'admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<OrganizerDashboard />} />
              <Route path="events" element={<MyEventsPage />} />
              <Route path="events/new" element={<CreateEventPage />} />
              <Route path="events/:id/edit" element={<EditEventPage />} />
              <Route path="events/:eventId/participants" element={<ParticipantManagementPage />} />
              <Route path="events/:eventId/results" element={<PublishResultsPage />} />
              <Route path="profile" element={<OrganizerProfilePage />} />
            </Route>

            {/* Admin Protected Portal */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="approvals" element={<EventApprovalsPage />} />
              <Route path="events" element={<AdminEventsPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="institutions" element={<AdminInstitutionsPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="registrations" element={<AdminRegistrationsPage />} />
              <Route path="profile" element={<AdminProfilePage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
