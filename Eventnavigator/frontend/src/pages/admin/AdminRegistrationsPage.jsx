import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { useNotifications } from '../../context/NotificationContext';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { Activity, Search, Calendar, User } from 'lucide-react';

const AdminRegistrationsPage = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const { showToast } = useNotifications();

  const fetchRegistrations = async () => {
    setLoading(true);
    try {
      const res = await adminService.getAllRegistrations({
        status: statusFilter,
        limit: 100,
      });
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

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.8rem',
            color: 'var(--accent-cyan)',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            marginBottom: '0.35rem',
          }}
        >
          GLOBAL AUDIT LOG
        </div>
        <h1>Registrations Monitor</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
          Real-time oversight of cross-college event participant enrollments and attendance verification.
        </p>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '1.75rem' }}>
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

      {loading ? (
        <LoadingSpinner text="Scanning registration records..." />
      ) : registrations.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No Registrations Found"
          description="There are currently no registration logs matching this criteria."
        />
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    borderBottom: '1px solid var(--border-subtle)',
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.78rem',
                  }}
                >
                  <th style={{ padding: '12px 16px' }}>STUDENT</th>
                  <th style={{ padding: '12px 16px' }}>EVENT & HOST</th>
                  <th style={{ padding: '12px 16px' }}>DATE</th>
                  <th style={{ padding: '12px 16px' }}>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map((reg) => (
                  <tr
                    key={reg._id}
                    style={{
                      borderBottom: '1px solid var(--border-subtle)',
                      transition: 'background-color var(--transition-fast)',
                    }}
                  >
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {reg.student?.name || 'Student Scholar'}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {reg.student?.email} • ID: {reg.student?.studentIdNumber || 'N/A'}
                      </div>
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {reg.event?.title}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--accent-lime)' }}>
                        {reg.event?.institution?.name} • {reg.event?.mode}
                      </div>
                    </td>

                    <td style={{ padding: '14px 16px', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {new Date(reg.createdAt).toLocaleDateString()}
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <StatusBadge status={reg.registrationStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRegistrationsPage;
