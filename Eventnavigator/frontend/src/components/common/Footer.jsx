import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Mail, Shield, BookOpen } from 'lucide-react';

const Footer = () => {
  return (
    <footer
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border-subtle)',
        padding: '4.5rem 0 2rem 0',
        marginTop: 'auto',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '2.5rem',
            marginBottom: '3.5rem',
          }}
        >
          {/* Brand Col */}
          <div style={{ maxWidth: '320px' }}>
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '1rem',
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
              <span
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.2rem',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                }}
              >
                EventNavigator
              </span>
            </Link>
            <p
              style={{
                fontSize: '0.88rem',
                color: 'var(--text-secondary)',
                lineHeight: '1.6',
                marginBottom: '1.25rem',
              }}
            >
              The centralized academic opportunity network connecting students, universities, and
              scholarly event organizers across the nation.
            </p>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.75rem',
                color: 'var(--accent-cyan)',
                backgroundColor: 'rgba(53, 214, 194, 0.08)',
                padding: '4px 10px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid rgba(53, 214, 194, 0.25)',
              }}
            >
              <Shield size={12} />
              <span>ACADEMIC ATLAS ARCHITECTURE</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4
              style={{
                fontSize: '0.9rem',
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-primary)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: '1.25rem',
              }}
            >
              Navigation
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <li>
                <Link to="/discover" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Discover Events
                </Link>
              </li>
              <li>
                <Link to="/#categories" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Academic Categories
                </Link>
              </li>
              <li>
                <Link to="/#how-it-works" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/discover?feeType=free" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Free Student Events
                </Link>
              </li>
            </ul>
          </div>

          {/* Portals & Roles */}
          <div>
            <h4
              style={{
                fontSize: '0.9rem',
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-primary)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: '1.25rem',
              }}
            >
              Portals
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <li>
                <Link to="/login" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Portal Login
                </Link>
              </li>
              <li>
                <Link to="/register/student" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Student Network Join
                </Link>
              </li>
              <li>
                <Link to="/register/organizer" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Organizer Registration
                </Link>
              </li>
              <li>
                <Link to="/verify-certificate" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Certificate Verification
                </Link>
              </li>
            </ul>
          </div>

          {/* Institutional Contact */}
          <div>
            <h4
              style={{
                fontSize: '0.9rem',
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-primary)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: '1.25rem',
              }}
            >
              Institutional Secretariat
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <Mail size={15} color="var(--accent-cyan)" />
                <span>academic.network@eventnavigator.ac.in</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <BookOpen size={15} color="var(--accent-lime)" />
                <span>Inter-University Academic Consortium</span>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                Exclusively supporting verified technical, computational, and research collegiate events.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: '1.75rem',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
          }}
        >
          <div>© {new Date().getFullYear()} EventNavigator Academic Atlas. All rights reserved.</div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <span>Discover. Connect. Grow.</span>
            <span>v1.0.0 MERN Production</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
