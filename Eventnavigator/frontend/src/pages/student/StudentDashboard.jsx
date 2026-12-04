import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { registrationService } from '../../services/registrationService';
import { certificateService } from '../../services/certificateService';
import { eventService } from '../../services/eventService';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import {
  CalendarCheck,
  Calendar,
  Award,
  Compass,
  ArrowRight,
  Clock,
  MapPin,
  Building2,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [recommendedEvents, setRecommendedEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [regRes, certRes, eventRes] = await Promise.all([
          registrationService.getMyRegistrations(),
          certificateService.getMyCertificates(),
          eventService.getApprovedEvents({ limit: 3, sort: 'popular' }),
        ]);
        setRegistrations(regRes.data || []);
        setCertificates(certRes.data || []);
        setRecommendedEvents(eventRes.data || []);
      } catch (err) {
        console.error('Failed to load student dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return <LoadingSpinner text="Loading your academic dashboard..." />;
  }

  const activeRegistrations = registrations.filter((r) => r.registrationStatus === 'Registered');
  const attendedRegistrations = registrations.filter((r) => r.registrationStatus === 'Attended');

  return (
    <div>
      {/* Welcome Banner */}
      <div
        className="card"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-active)',
          padding: '2rem',
          marginBottom: '2rem',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.8rem',
              color: 'var(--accent-cyan)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              marginBottom: '0.4rem',
            }}
          >
            STUDENT SCHOLAR WORKSPACE
          </div>
          <h1 style={{ fontSize: '1.9rem', marginBottom: '0.5rem' }}>
            Welcome back, {user?.name}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '640px' }}>
            {user?.institution?.name
              ? `${user.institution.name} • ${user.department || 'Enrolled Student'}`
              : 'Affiliate with your institution in Profile to unlock targeted inter-university event invitations.'}
          </p>
        </div>
      </div>

      {/* Metric Tiles */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2.5rem',
        }}
      >
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              TOTAL ENROLLED
            </span>
            <CalendarCheck size={18} color="var(--accent-cyan)" />
          </div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem' }}>
            {registrations.length}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Academic Registrations
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              ACTIVE SEATS
            </span>
            <Calendar size={18} color="var(--accent-lime)" />
          </div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem', color: 'var(--accent-lime)' }}>
            {activeRegistrations.length}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Confirmed Upcoming Seats
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              ATTENDED
            </span>
            <CheckCircle2 size={18} color="var(--text-primary)" />
          </div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem' }}>
            {attendedRegistrations.length}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Completed Events
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              CREDENTIALS
            </span>
            <Award size={18} color="var(--accent-cyan)" />
          </div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem', color: 'var(--accent-cyan)' }}>
            {certificates.length}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Verified Certificates
          </div>
        </div>
      </div>

      {/* Main Grid: My Active Registrations & Recommended Events */}
      <div className="grid-sidebar">
        {/* Left: My Upcoming Registrations */}
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.25rem',
            }}
          >
            <h2 style={{ fontSize: '1.35rem' }}>My Registered Events</h2>
            <Link to="/student/registrations" style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {registrations.length === 0 ? (
            <EmptyState
              title="No Registered Events Yet"
              description="Explore approved national hackathons, workshops, and competitions to enroll."
              action={
                <Link to="/discover" className="btn btn-primary btn-sm">
                  Browse Academic Events
                </Link>
              }
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {registrations.slice(0, 4).map((reg) => {
                const evt = reg.event;
                if (!evt) return null;

                const startDate = new Date(evt.startDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });

                return (
                  <div
                    key={reg._id}
                    className="card"
                    style={{
                      padding: '1.25rem 1.5rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1rem',
                      backgroundColor: 'var(--bg-card)',
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <StatusBadge status={reg.registrationStatus} />
                        <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-lime)' }}>
                          {evt.mode}
                        </span>
                      </div>
                      <h4
                        style={{
                          fontSize: '1.05rem',
                          marginBottom: '4px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {evt.title}
                      </h4>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        {evt.institution?.name} • Date: <span style={{ fontFamily: 'var(--font-mono)' }}>{startDate}</span>
                      </div>
                    </div>

                    <Link to={`/events/${evt.slug || evt._id}`} className="btn btn-outline btn-sm">
                      Details
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Recommended Events */}
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.25rem',
            }}
          >
            <h2 style={{ fontSize: '1.35rem' }}>Popular Opportunities</h2>
            <Link to="/discover" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              See More
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recommendedEvents.map((rec) => (
              <div
                key={rec._id}
                className="card"
                style={{
                  padding: '1.25rem',
                  backgroundColor: 'var(--bg-card)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    className="badge"
                    style={{
                      backgroundColor: 'rgba(53, 214, 194, 0.1)',
                      color: rec.category?.color || 'var(--accent-cyan)',
                      fontSize: '0.7rem',
                    }}
                  >
                    {rec.category?.name}
                  </span>
                  <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-lime)' }}>
                    {!rec.fee || rec.fee === 0 ? 'FREE' : `₹${rec.fee}`}
                  </span>
                </div>

                <h4 style={{ fontSize: '0.98rem', lineHeight: '1.3' }}>{rec.title}</h4>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {rec.institution?.name}
                </div>

                <div style={{ marginTop: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {rec.registeredCount || 0} enrolled
                  </span>
                  <Link
                    to={`/events/${rec.slug || rec._id}`}
                    style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: 600 }}
                  >
                    Explore →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
