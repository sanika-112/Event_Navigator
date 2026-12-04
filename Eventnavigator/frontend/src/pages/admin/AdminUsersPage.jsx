import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { useNotifications } from '../../context/NotificationContext';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { Users, Search, Ban, CheckCircle } from 'lucide-react';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { showToast } = useNotifications();

  const fetchUsers = async (searchQuery = search, role = roleFilter) => {
    setLoading(true);
    try {
      const res = await adminService.getAllUsers({
        search: searchQuery,
        role,
        limit: 100,
      });
      setUsers(res.data || []);
    } catch (err) {
      console.error(err);
      showToast('Failed to load user directory', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(search, roleFilter);
  }, [roleFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers(search, roleFilter);
  };

  const handleToggleStatus = async (userId) => {
    try {
      const res = await adminService.toggleUserStatus(userId);
      showToast(res.message, 'success');
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, isActive: res.data.isActive } : u))
      );
    } catch (err) {
      showToast(err.message, 'error');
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
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            marginBottom: '0.35rem',
          }}
        >
          IDENTITY &amp; ACCESS MANAGEMENT
        </div>
        <h1>User Directory</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
          Manage registered students, event organizers, affiliated institutions, and account status.
        </p>
      </div>

      {/* Role Filter Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '1.25rem' }}>
        {[
          { key: 'all', label: 'All Users' },
          { key: 'organizer', label: 'Organizers' },
          { key: 'student', label: 'Students' },
          { key: 'admin', label: 'Admins' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setRoleFilter(tab.key)}
            className={`btn ${roleFilter === tab.key ? 'btn-primary' : 'btn-outline'} btn-sm`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search Toolbar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.75rem',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '8px', flex: '1 1 320px', maxWidth: '520px' }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <Search
              size={18}
              style={{
                position: 'absolute',
                left: '13px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '40px' }}
              placeholder="Search users by name, email, or college..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-sm" style={{ height: '44px', padding: '0 1.15rem' }}>
            Search
          </button>
        </form>

        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
          }}
        >
          TOTAL USERS: <strong style={{ color: 'var(--accent-lime)' }}>{users.length}</strong>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Retrieving user directory..." />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Users Found"
          description="No accounts match your current role or search filter."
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
                  <th style={{ padding: '12px 16px' }}>USER</th>
                  <th style={{ padding: '12px 16px' }}>ROLE</th>
                  <th style={{ padding: '12px 16px' }}>COLLEGE / UNIVERSITY</th>
                  <th style={{ padding: '12px 16px' }}>DETAILS</th>
                  <th style={{ padding: '12px 16px' }}>JOIN DATE</th>
                  <th style={{ padding: '12px 16px' }}>STATUS</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr
                    key={u._id}
                    style={{
                      borderBottom: '1px solid var(--border-subtle)',
                      transition: 'background-color var(--transition-fast)',
                    }}
                  >
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{u.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{u.email}</div>
                      {u.phone && (
                        <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                          {u.phone}
                        </div>
                      )}
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <span
                        className="badge"
                        style={{
                          backgroundColor:
                            u.role === 'admin'
                              ? 'rgba(250, 204, 21, 0.15)'
                              : u.role === 'organizer'
                              ? 'rgba(184, 232, 121, 0.12)'
                              : 'rgba(53, 214, 194, 0.12)',
                          color:
                            u.role === 'admin'
                              ? '#facc15'
                              : u.role === 'organizer'
                              ? 'var(--accent-lime)'
                              : 'var(--accent-cyan)',
                          border: '1px solid rgba(148, 163, 184, 0.2)',
                        }}
                      >
                        {u.role}
                      </span>
                    </td>

                    <td style={{ padding: '14px 16px', fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                      {u.institution?.name || 'Not specified'}
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      {u.role === 'organizer' ? (
                        <>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                            {u.organizerDetails?.designation || 'Event Organizer'}
                          </div>
                          {(u.organizerDetails?.website || u.institution?.website || u.institution?.contactEmail) && (
                            <div style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)' }}>
                              {u.organizerDetails?.website || u.institution?.website || u.institution?.contactEmail}
                            </div>
                          )}
                        </>
                      ) : (
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                          {u.department || (u.role === 'admin' ? 'Platform Admin' : 'Student')}
                          {u.studentIdNumber ? ` • ${u.studentIdNumber}` : ''}
                        </div>
                      )}
                    </td>

                    <td style={{ padding: '14px 16px', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <StatusBadge status={u.isActive ? 'Active' : 'Suspended'} />
                    </td>

                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <button
                        onClick={() => handleToggleStatus(u._id)}
                        className={`btn ${u.isActive ? 'btn-danger' : 'btn-outline'} btn-sm`}
                        style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                      >
                        {u.isActive ? <Ban size={13} /> : <CheckCircle size={13} />}
                        <span>{u.isActive ? 'Suspend' : 'Activate'}</span>
                      </button>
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

export default AdminUsersPage;
