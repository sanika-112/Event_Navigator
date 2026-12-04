import React from 'react';
import { Compass } from 'lucide-react';

const EmptyState = ({
  icon: Icon = Compass,
  title = 'No Academic Records Found',
  description = 'There are no active entries matching your current filters or criteria.',
  action = null,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '4rem 1.5rem',
        backgroundColor: 'var(--bg-secondary)',
        border: '1px dashed var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        maxWidth: '560px',
        margin: '2rem auto',
      }}
    >
      <div
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: 'rgba(53, 214, 194, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '1.25rem',
          border: '1px solid rgba(53, 214, 194, 0.25)',
        }}
      >
        <Icon size={28} color="var(--accent-cyan)" />
      </div>
      <h3
        style={{
          fontSize: '1.3rem',
          marginBottom: '0.5rem',
          color: 'var(--text-primary)',
        }}
      >
        {title}
      </h3>
      <p
        style={{
          color: 'var(--text-secondary)',
          fontSize: '0.92rem',
          maxWidth: '420px',
          lineHeight: '1.5',
          marginBottom: action ? '1.5rem' : '0',
        }}
      >
        {description}
      </p>
      {action && <div>{action}</div>}
    </div>
  );
};

export default EmptyState;
