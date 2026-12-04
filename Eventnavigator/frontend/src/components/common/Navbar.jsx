import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from './NotificationBell';
import { Menu, X, Compass, ChevronDown, User, LogOut, LayoutDashboard, PlusCircle } from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, logout, isAdmin, isOrganizer } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname, location.hash]);

  const getDashboardPath = () => {
    if (isAdmin) return '/admin';
    if (isOrganizer) return '/organizer';
    return '/student';
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backgroundColor: 'rgba(8, 13, 22, 0.92)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-subtle)',
        transition: 'all var(--transition-fast)',
      }}
    >
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '72px' }}>
        {/* Brand Logo & Name */}
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            textDecoration: 'none',
          }}
        >
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-active)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Compass size={20} color="var(--accent-cyan)" />
          </div>
          <div>
            <span
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '1.25rem',
                fontWeight: 700,
                color: 'var(--text-primary)',
                letterSpacing: '-0.02em',
                display: 'block',
                lineHeight: '1.1',
              }}
            >
              EventNavigator
            </span>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.68rem',
                color: 'var(--accent-cyan)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              Academic Atlas
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav
          style={{
            display: 'none',
            alignItems: 'center',
            gap: '2rem',
          }}
          className="desktop-nav"
        >
          <Link
            to="/discover"
            style={{
              color: location.pathname === '/discover' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
              fontSize: '0.92rem',
              fontWeight: 500,
              transition: 'color var(--transition-fast)',
            }}
          >
            Discover
          </Link>
          <Link
            to="/#categories"
            style={{
              color: 'var(--text-secondary)',
              fontSize: '0.92rem',
              fontWeight: 500,
            }}
          >
            Categories
          </Link>
          <Link
            to="/#how-it-works"
            style={{
              color: 'var(--text-secondary)',
              fontSize: '0.92rem',
              fontWeight: 500,
            }}
          >
            How It Works
          </Link>

          {isOrganizer && (
            <Link
              to="/organizer/events/new"
              className="btn btn-outline btn-sm"
              style={{ gap: '6px' }}
            >
              <PlusCircle size={15} />
              <span>Create Event</span>
            </Link>
          )}
        </nav>

        {/* Auth / Action Corner */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {isAuthenticated ? (
            <>
              <NotificationBell />

              {/* User Dropdown */}
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-heading)',
                    fontSize: '0.88rem',
                  }}
                >
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(53, 214, 194, 0.15)',
                      color: 'var(--accent-cyan)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                    }}
                  >
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <span style={{ maxWidth: '110px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user?.name}
                  </span>
                  <ChevronDown size={14} color="var(--text-muted)" />
                </button>

                {userDropdownOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 8px)',
                      right: 0,
                      width: '220px',
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid var(--border-active)',
                      borderRadius: 'var(--radius-sm)',
                      boxShadow: 'var(--shadow-lg)',
                      zIndex: 100,
                      overflow: 'hidden',
                      animation: 'fadeIn 0.15s ease',
                    }}
                  >
                    <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border-subtle)' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {user?.name}
                      </div>
                      <div
                        style={{
                          fontSize: '0.72rem',
                          fontFamily: 'var(--font-mono)',
                          color: 'var(--accent-cyan)',
                          textTransform: 'uppercase',
                        }}
                      >
                        {user?.role} ACCOUNT
                      </div>
                    </div>

                    <Link
                      to={getDashboardPath()}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 14px',
                        fontSize: '0.86rem',
                        color: 'var(--text-primary)',
                        borderBottom: '1px solid var(--border-subtle)',
                      }}
                    >
                      <LayoutDashboard size={15} color="var(--accent-cyan)" />
                      <span>Dashboard</span>
                    </Link>

                    <Link
                      to={`${getDashboardPath()}/profile`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 14px',
                        fontSize: '0.86rem',
                        color: 'var(--text-primary)',
                        borderBottom: '1px solid var(--border-subtle)',
                      }}
                    >
                      <User size={15} color="var(--accent-lime)" />
                      <span>My Profile</span>
                    </Link>

                    <button
                      onClick={handleLogout}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 14px',
                        fontSize: '0.86rem',
                        color: '#f87171',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <LogOut size={15} />
                      <span>Log Out</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Link to="/login" className="btn btn-outline btn-sm">
                Login
              </Link>
              <Link to="/register/student" className="btn btn-primary btn-sm">
                Join the Network
              </Link>
            </div>
          )}

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              display: 'none',
              background: 'none',
              border: 'none',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              padding: '6px',
            }}
            className="mobile-toggle"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-secondary)',
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          <Link to="/discover" style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>
            Discover Events
          </Link>
          <Link to="/#categories" style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>
            Academic Categories
          </Link>
          <Link to="/#how-it-works" style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>
            How It Works
          </Link>

          {!isAuthenticated && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
              <Link to="/login" className="btn btn-outline" style={{ width: '100%' }}>
                Login
              </Link>
              <Link to="/register/student" className="btn btn-primary" style={{ width: '100%' }}>
                Student Registration
              </Link>
              <Link to="/register/organizer" className="btn btn-secondary" style={{ width: '100%' }}>
                Organizer Registration
              </Link>
            </div>
          )}
        </div>
      )}

      <style>{`
        @media (min-width: 769px) {
          .desktop-nav {
            display: flex !important;
          }
        }
        @media (max-width: 768px) {
          .mobile-toggle {
            display: block !important;
          }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
