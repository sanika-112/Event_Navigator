import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { eventService } from '../../services/eventService';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import {
  FolderKanban,
  Calendar,
  Users,
  CheckCircle,
  PlusCircle,
  ArrowRight,
  ExternalLink,
  Edit3,
} from 'lucide-react';

const OrganizerDashboard = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrganizerData = async () => {
      try {
        const res = await eventService.getOrganizerEvents();
        setEvents(res.data || []);
      } catch (err) {
        console.error('Failed to load organizer events:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrganizerData();
  }, []);

  if (loading) {
    return <LoadingSpinner text="Loading organizer analytics and events..." />;
  }

  const upcomingEvents = events.filter((e) => ['Approved', 'Upcoming'].includes(e.status));
  const completedEvents = events.filter((e) => e.status === 'Completed');
  const totalRegistrations = events.reduce((sum, e) => sum + (e.registeredCount || 0), 0);

  return (
    <div>
      {/* Header Banner */}
      <div
        className="card"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-active)',
          padding: '2rem',
          marginBottom: '2rem',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1.5rem',
        }}
      >
        <div>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.8rem',
              color: 'var(--accent-lime)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              marginBottom: '0.4rem',
            }}
          >
            ORGANIZER STUDIO & PUBLISHING SUITE
          </div>
          <h1 style={{ fontSize: '1.9rem', marginBottom: '0.5rem' }}>{user?.name}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            {user?.organizerDetails?.designation ? `${user.organizerDetails.designation} • ` : ''}
            {user?.institution?.name || 'Verified Academic Host'}
          </p>
        </div>

        <Link to="/organizer/events/new" className="btn btn-primary" style={{ gap: '8px' }}>
          <PlusCircle size={18} />
          <span>Create New Event</span>
        </Link>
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
              TOTAL EVENTS
            </span>
            <FolderKanban size={18} color="var(--accent-cyan)" />
          </div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem' }}>
            {events.length}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Created Under Profile
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              LIVE / UPCOMING
            </span>
            <Calendar size={18} color="var(--accent-lime)" />
          </div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem', color: 'var(--accent-lime)' }}>
            {upcomingEvents.length}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Approved & Active
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              COMPLETED
            </span>
            <CheckCircle size={18} color="var(--text-primary)" />
          </div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem' }}>
            {completedEvents.length}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Concluded Academic Events
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              REGISTRATIONS
            </span>
            <Users size={18} color="var(--accent-cyan)" />
          </div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem', color: 'var(--accent-cyan)' }}>
            {totalRegistrations}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Total Student Participants
          </div>
        </div>
      </div>

      {/* Events Table Section */}
      <div className="card" style={{ padding: '1.75rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1.5rem',
          }}
        >
          <h2 style={{ fontSize: '1.35rem' }}>My Published Events</h2>
          <Link to="/organizer/events" style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span>Manage All ({events.length})</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {events.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No Events Created Yet"
            description="Create your first academic hackathon, technical workshop, or symposium to reach students across universities."
            action={
              <Link to="/organizer/events/new" className="btn btn-primary btn-sm">
                Create First Event
              </Link>
            }
          />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                  <th style={{ padding: '10px 14px' }}>TITLE</th>
                  <th style={{ padding: '10px 14px' }}>STATUS</th>
                  <th style={{ padding: '10px 14px' }}>DATE</th>
                  <th style={{ padding: '10px 14px' }}>SEATS</th>
                  <th style={{ padding: '10px 14px', textAlign: 'right' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {events.slice(0, 6).map((evt) => (
                  <tr
                    key={evt._id}
                    style={{
                      borderBottom: '1px solid var(--border-subtle)',
                      transition: 'background-color var(--transition-fast)',
                    }}
                  >
                    <td style={{ padding: '14px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>
                        {evt.title}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {evt.category?.name} • {evt.mode}
                      </div>
                    </td>

                    <td style={{ padding: '14px' }}>
                      <StatusBadge status={evt.status} />
                    </td>

                    <td style={{ padding: '14px', fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {new Date(evt.startDate).toLocaleDateString()}
                    </td>

                    <td style={{ padding: '14px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--accent-cyan)' }}>
                      {evt.registeredCount || 0} / {evt.capacity}
                    </td>

                    <td style={{ padding: '14px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <Link
                          to={`/organizer/events/${evt._id}/participants`}
                          className="btn btn-outline btn-sm"
                          style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                        >
                          <Users size={14} />
                          <span>Participants</span>
                        </Link>

                        <Link
                          to={`/organizer/events/${evt._id}/edit`}
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '4px 8px' }}
                          title="Edit Event"
                        >
                          <Edit3 size={14} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrganizerDashboard;
