import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  Users,
  Building2,
  Calendar,
  CheckSquare,
  Activity,
  ArrowRight,
  Shield,
  Layers,
  AlertTriangle,
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await adminService.getDashboardStats();
        setStats(res.data);
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <LoadingSpinner text="Compiling platform-wide academic metrics..." />;
  }

  return (
    <div>
      {/* Platform Security Banner */}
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
          gap: '1rem',
        }}
      >
        <div>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.8rem',
              color: 'var(--accent-cyan)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              marginBottom: '0.4rem',
            }}
          >
            PLATFORM ADMINISTRATION & COMPLIANCE
          </div>
          <h1 style={{ fontSize: '1.9rem', marginBottom: '0.5rem' }}>
            Academic Atlas Control Center
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            System-level monitoring, event compliance reviews, user accounts, and inter-institutional integrity.
          </p>
        </div>

        {stats?.pendingEvents > 0 && (
          <Link
            to="/admin/approvals"
            className="btn btn-primary"
            style={{ backgroundColor: '#facc15', color: '#000', border: 'none', gap: '8px' }}
          >
            <AlertTriangle size={18} />
            <span>Review Pending Approvals ({stats.pendingEvents})</span>
          </Link>
        )}
      </div>

      {/* 5 Key Metric Tiles */}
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
              TOTAL USERS
            </span>
            <Users size={18} color="var(--accent-cyan)" />
          </div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem' }}>
            {stats?.totalUsers || 0}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {stats?.totalStudents || 0} Students • {stats?.totalOrganizers || 0} Organizers
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              INSTITUTIONS
            </span>
            <Building2 size={18} color="var(--accent-lime)" />
          </div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem', color: 'var(--accent-lime)' }}>
            {stats?.totalInstitutions || 0}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Active Universities & Colleges
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              TOTAL EVENTS
            </span>
            <Calendar size={18} color="var(--text-primary)" />
          </div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem' }}>
            {stats?.totalEvents || 0}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {stats?.approvedEvents || 0} Approved & Live
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              PENDING REVIEW
            </span>
            <CheckSquare size={18} color="#facc15" />
          </div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem', color: '#facc15' }}>
            {stats?.pendingEvents || 0}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Awaiting Admin Decision
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              TOTAL ENROLLMENTS
            </span>
            <Activity size={18} color="var(--accent-cyan)" />
          </div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem', color: 'var(--accent-cyan)' }}>
            {stats?.totalRegistrations || 0}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Platform Registrations
          </div>
        </div>
      </div>

      {/* Two Column Section: Recent Events & Recent Platform Registrations */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '2rem',
          marginBottom: '2.5rem',
        }}
      >
        {/* Recent Events List */}
        <div className="card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Latest Submissions</h3>
            <Link to="/admin/events" style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {!stats?.recentEvents || stats.recentEvents.length === 0 ? (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', padding: '1rem 0' }}>
                No event submissions yet.
              </p>
            ) : (
              stats.recentEvents.map((evt) => (
                <div
                  key={evt._id}
                  style={{
                    padding: '12px 14px',
                    backgroundColor: 'var(--bg-secondary)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                      {evt.title}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {evt.institution?.name} • By {evt.organizer?.name}
                    </div>
                  </div>
                  <StatusBadge status={evt.status} />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Registrations List */}
        <div className="card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Live Enrollment Activity</h3>
            <Link to="/admin/registrations" style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>Monitor All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {!stats?.recentRegistrations || stats.recentRegistrations.length === 0 ? (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', padding: '1rem 0' }}>
                No registrations recorded yet.
              </p>
            ) : (
              stats.recentRegistrations.map((reg) => (
                <div
                  key={reg._id}
                  style={{
                    padding: '12px 14px',
                    backgroundColor: 'var(--bg-secondary)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                      {reg.student?.name}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)' }}>
                      {reg.event?.title}
                    </div>
                  </div>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.75rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    {new Date(reg.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
