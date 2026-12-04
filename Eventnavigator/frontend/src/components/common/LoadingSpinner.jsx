import React from 'react';

const LoadingSpinner = ({ text = 'Loading data...', size = 'md' }) => {
  const sizeMap = {
    sm: { circle: 24, stroke: 2.5 },
    md: { circle: 40, stroke: 3 },
    lg: { circle: 56, stroke: 4 },
  };

  const { circle, stroke } = sizeMap[size] || sizeMap.md;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        gap: '1rem',
      }}
    >
      <div
        style={{
          width: `${circle}px`,
          height: `${circle}px`,
          border: `${stroke}px solid rgba(53, 214, 194, 0.15)`,
          borderTop: `${stroke}px solid var(--accent-cyan)`,
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }}
      />
      {text && (
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
            letterSpacing: '0.04em',
          }}
        >
          {text}
        </span>
      )}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default LoadingSpinner;
