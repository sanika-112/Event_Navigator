import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from '../common/NotificationBell';
import {
  Compass,
  LayoutDashboard,
  CalendarCheck,
  Award,
  User,
  LogOut,
  PlusCircle,
  FolderKanban,
  CheckSquare,
  Users,
  Building2,
  Layers,
  Activity,
  Menu,
  X,
  ArrowLeft,
} from 'lucide-react';

const DashboardLayout = () => {
  const { user, logout, isAdmin, isOrganizer, isStudent } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getNavItems = () => {
    if (isAdmin) {
      return [
        { label: 'Platform Overview', path: '/admin', icon: LayoutDashboard },
        { label: 'Event Approvals', path: '/admin/approvals', icon: CheckSquare },
        { label: 'Manage Events', path: '/admin/events', icon: FolderKanban },
        { label: 'User Directory', path: '/admin/users', icon: Users },
        { label: 'Institutions', path: '/admin/institutions', icon: Building2 },
        { label: 'Event Categories', path: '/admin/categories', icon: Layers },
        { label: 'Registrations Monitor', path: '/admin/registrations', icon: Activity },
        { label: 'Admin Profile', path: '/admin/profile', icon: User },
      ];
    }

    if (isOrganizer) {
      return [
        { label: 'Organizer Studio', path: '/organizer', icon: LayoutDashboard },
        { label: 'My Published Events', path: '/organizer/events', icon: FolderKanban },
        { label: 'Submit New Event', path: '/organizer/events/new', icon: PlusCircle },
        { label: 'Organizer Profile', path: '/organizer/profile', icon: User },
      ];
    }

    // Student / Attendee
    return [
      { label: 'Student Dashboard', path: '/student', icon: LayoutDashboard },
      { label: 'My Registrations', path: '/student/registrations', icon: CalendarCheck },
      { label: 'My Certificates', path: '/student/certificates', icon: Award },
      { label: 'Student Profile', path: '/student/profile', icon: User },
    ];
  };

  const navItems = getNavItems();

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: 'var(--bg-primary)',
      }}
    >
      {/* Sidebar Desktop */}
      <aside
        style={{
          width: '260px',
          backgroundColor: 'var(--bg-secondary)',
          borderRight: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          position: 'sticky',
          top: 0,
          height: '100vh',
          zIndex: 40,
        }}
        className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}
      >
        {/* Brand Header */}
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '6px',
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-active)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Compass size={18} color="var(--accent-cyan)" />
            </div>
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.1rem',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  lineHeight: '1.1',
                }}
              >
                EventNavigator
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.65rem',
                  color: 'var(--accent-cyan)',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                }}
              >
                {user?.role} PORTAL
              </div>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            style={{
              display: 'none',
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
            }}
            className="mobile-close-btn"
          >
            <X size={20} />
          </button>
        </div>

        {/* User Card */}
        <div
          style={{
            padding: '1rem 1.5rem',
            borderBottom: '1px solid var(--border-subtle)',
            backgroundColor: 'rgba(22, 34, 51, 0.4)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: 'rgba(53, 214, 194, 0.15)',
                color: 'var(--accent-cyan)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.9rem',
              }}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div
                style={{
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {user?.name}
              </div>
              <div
                style={{
                  fontSize: '0.72rem',
                  color: 'var(--text-muted)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {user?.email}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav
          style={{
            padding: '1.25rem 0.75rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.35rem',
            flex: 1,
            overflowY: 'auto',
          }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.path ||
              (item.path !== '/admin' &&
                item.path !== '/organizer' &&
                item.path !== '/student' &&
                location.pathname.startsWith(item.path));

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '0.65rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.88rem',
                  fontWeight: 500,
                  color: isActive ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                  backgroundColor: isActive ? 'rgba(53, 214, 194, 0.1)' : 'transparent',
                  border: `1px solid ${isActive ? 'rgba(53, 214, 194, 0.3)' : 'transparent'}`,
                  transition: 'all var(--transition-fast)',
                }}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div
            style={{
              margin: '1rem 0',
              borderTop: '1px solid var(--border-subtle)',
            }}
          />

          <Link
            to="/discover"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '0.65rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.88rem',
              color: 'var(--text-secondary)',
            }}
          >
            <Compass size={17} color="var(--accent-lime)" />
            <span>Discover Events</span>
          </Link>

          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '0.65rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.88rem',
              color: 'var(--text-secondary)',
            }}
          >
            <ArrowLeft size={17} />
            <span>Public Home</span>
          </Link>
        </nav>

        {/* Logout Bottom Footer */}
        <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--border-subtle)' }}>
          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '0.6rem 1rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              color: '#f87171',
              cursor: 'pointer',
              fontFamily: 'var(--font-heading)',
              fontSize: '0.85rem',
            }}
          >
            <LogOut size={16} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top Header Bar */}
        <header
          style={{
            height: '68px',
            backgroundColor: 'rgba(8, 13, 22, 0.95)',
            backdropFilter: 'blur(10px)',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 1.5rem',
            position: 'sticky',
            top: 0,
            zIndex: 30,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              onClick={() => setSidebarOpen(true)}
              style={{
                display: 'none',
                background: 'none',
                border: 'none',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                padding: '4px',
              }}
              className="mobile-open-btn"
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.82rem',
                color: 'var(--accent-cyan)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-lime)',
                  display: 'inline-block',
                }}
              />
              <span>SYSTEM ONLINE • {user?.institution?.name || 'INTER-COLLEGE NETWORK'}</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <NotificationBell />
            <Link
              to="/discover"
              className="btn btn-outline btn-sm"
              style={{ fontSize: '0.82rem', padding: '0.35rem 0.8rem' }}
            >
              Browse Events
            </Link>
          </div>
        </header>

        {/* Dashboard Main View Container */}
        <main style={{ flex: 1, padding: '2rem 1.5rem', maxWidth: '1300px', width: '100%', margin: '0 auto' }}>
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .dashboard-sidebar {
            position: fixed !important;
            left: -280px;
            top: 0;
            bottom: 0;
            transition: left var(--transition-normal);
            box-shadow: 4px 0 24px rgba(0,0,0,0.8);
          }
          .dashboard-sidebar.open {
            left: 0 !important;
          }
          .mobile-open-btn {
            display: block !important;
          }
          .mobile-close-btn {
            display: block !important;
          }
        }
      `}</style>
    </div>
  );
};

export default DashboardLayout;
