import React from 'react';

const StatusBadge = ({ status }) => {
  const getBadgeConfig = (st) => {
    switch (st?.toLowerCase()) {
      case 'approved':
      case 'registered':
      case 'present':
      case 'attended':
      case 'active':
      case 'completed':
        return {
          bg: 'rgba(53, 214, 194, 0.12)',
          color: 'var(--accent-cyan)',
          border: 'rgba(53, 214, 194, 0.35)',
          dot: 'var(--accent-cyan)',
        };
      case 'pending approval':
      case 'pending':
      case 'waitlisted':
      case 'draft':
        return {
          bg: 'rgba(250, 204, 21, 0.12)',
          color: '#facc15',
          border: 'rgba(250, 204, 21, 0.35)',
          dot: '#facc15',
        };
      case 'upcoming':
      case 'ongoing':
        return {
          bg: 'rgba(184, 232, 121, 0.12)',
          color: 'var(--accent-lime)',
          border: 'rgba(184, 232, 121, 0.35)',
          dot: 'var(--accent-lime)',
        };
      case 'rejected':
      case 'cancelled':
      case 'absent':
      case 'suspended':
      case 'inactive':
        return {
          bg: 'rgba(239, 68, 68, 0.12)',
          color: '#f87171',
          border: 'rgba(239, 68, 68, 0.35)',
          dot: '#f87171',
        };
      default:
        return {
          bg: 'rgba(148, 163, 184, 0.12)',
          color: 'var(--text-secondary)',
          border: 'var(--border-subtle)',
          dot: 'var(--text-muted)',
        };
    }
  };

  const config = getBadgeConfig(status);

  return (
    <span
      className="badge"
      style={{
        backgroundColor: config.bg,
        color: config.color,
        border: `1px solid ${config.border}`,
      }}
    >
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: config.dot,
          display: 'inline-block',
        }}
      />
      {status}
    </span>
  );
};

export default StatusBadge;
