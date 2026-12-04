import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { registrationService } from '../../services/registrationService';
import { useNotifications } from '../../context/NotificationContext';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { Calendar, MapPin, Globe, ExternalLink, XCircle } from 'lucide-react';

const MyRegistrationsPage = () => {
  const [registrations, setRegistrations] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedReg, setSelectedReg] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const { showToast } = useNotifications();

  const fetchRegistrations = async () => {
    setLoading(true);
    try {
      const res = await registrationService.getMyRegistrations(statusFilter === 'all' ? '' : statusFilter);
      setRegistrations(res.data || []);
    } catch (err) {
      console.error(err);
      showToast('Failed to load registrations', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, [statusFilter]);

  const handleCancelRegistration = async () => {
    if (!selectedReg) return;
    setCancelLoading(true);
    try {
      await registrationService.cancelRegistration(selectedReg._id, 'Cancelled from Student Dashboard');
      showToast('Registration cancelled successfully.', 'success');
      setSelectedReg(null);
      fetchRegistrations();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCancelLoading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.8rem',
            color: 'var(--accent-cyan)',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            marginBottom: '0.35rem',
          }}
        >
          STUDENT PORTAL
        </div>
        <h1>My Event Registrations</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
          Track and manage your confirmed seats, waitlists, and attendance across colleges.
        </p>
      </div>

      {/* Status Filter Tabs */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          marginBottom: '2rem',
          borderBottom: '1px solid var(--border-subtle)',
          paddingBottom: '1rem',
        }}
      >
        {['all', 'Registered', 'Attended', 'Waitlisted', 'Cancelled'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`btn ${statusFilter === st ? 'btn-primary' : 'btn-outline'} btn-sm`}
          >
            {st === 'all' ? 'All Registrations' : st}
          </button>
        ))}
      </div>

      {/* Registrations List */}
      {loading ? (
        <LoadingSpinner text="Retrieving registrations..." />
      ) : registrations.length === 0 ? (
        <EmptyState
          title="No Registrations Found"
          description={`You do not have any registrations currently under '${statusFilter}'.`}
          action={
            <Link to="/discover" className="btn btn-primary btn-sm">
              Discover Open Events
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {registrations.map((reg) => {
            const evt = reg.event;
            if (!evt) return null;

            const startDate = new Date(evt.startDate).toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <div
                key={reg._id}
                className="card"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1.5rem',
                  padding: '1.5rem',
                  backgroundColor: 'var(--bg-card)',
                }}
              >
                <div style={{ flex: '1 1 340px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.5rem' }}>
                    <StatusBadge status={reg.registrationStatus} />
                    {evt.category && (
                      <span
                        className="badge"
                        style={{
                          backgroundColor: 'rgba(53, 214, 194, 0.08)',
                          color: evt.category.color || 'var(--accent-cyan)',
                          fontSize: '0.75rem',
                        }}
                      >
                        {evt.category.name}
                      </span>
                    )}
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--accent-lime)' }}>
                      {evt.mode}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.2rem', marginBottom: '0.35rem' }}>
                    <Link to={`/events/${evt.slug || evt._id}`} style={{ color: 'var(--text-primary)' }}>
                      {evt.title}
                    </Link>
                  </h3>

                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    {evt.institution?.name} • {evt.city || evt.institution?.city}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '1rem',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.8rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <span>Event Date: {startDate}</span>
                    <span>Registered on: {new Date(reg.registrationDate).toLocaleDateString()}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Link to={`/events/${evt.slug || evt._id}`} className="btn btn-outline btn-sm">
                    <span>Event Details</span>
                    <ExternalLink size={14} />
                  </Link>

                  {['Registered', 'Waitlisted'].includes(reg.registrationStatus) && (
                    <button
                      onClick={() => setSelectedReg(reg)}
                      className="btn btn-danger btn-sm"
                    >
                      <XCircle size={14} />
                      <span>{reg.registrationStatus === 'Waitlisted' ? 'Leave Waitlist' : 'Cancel'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancellation Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={!!selectedReg}
        onClose={() => setSelectedReg(null)}
        onConfirm={handleCancelRegistration}
        title="Cancel Event Registration"
        message={`Are you sure you want to cancel your seat for "${selectedReg?.event?.title}"? This will release your spot to other students.`}
        confirmText="Confirm Cancellation"
        isDanger={true}
        loading={cancelLoading}
      />
    </div>
  );
};

export default MyRegistrationsPage;
