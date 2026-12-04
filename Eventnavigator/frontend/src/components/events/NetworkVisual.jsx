import React from 'react';

const NetworkVisual = () => {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '520px',
        aspectRatio: '1/1',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Background glow radial */}
      <div
        style={{
          position: 'absolute',
          width: '80%',
          height: '80%',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(53, 214, 194, 0.12) 0%, rgba(184, 232, 121, 0.04) 45%, transparent 70%)',
          filter: 'blur(32px)',
          pointerEvents: 'none',
        }}
      />

      <svg
        viewBox="0 0 500 500"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: '100%', height: '100%', overflow: 'visible' }}
      >
        <defs>
          <linearGradient id="cyanLine" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#35D6C2" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#B8E879" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="orbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#35D6C2" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#162233" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#B8E879" stopOpacity="0.4" />
          </linearGradient>
          <filter id="glowCyan" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Orbital Rings */}
        <circle
          cx="250"
          cy="250"
          r="210"
          stroke="rgba(148, 163, 184, 0.1)"
          strokeWidth="1.2"
          strokeDasharray="4 6"
        />
        <circle
          cx="250"
          cy="250"
          r="160"
          stroke="url(#orbitGrad)"
          strokeWidth="1.5"
          strokeDasharray="6 8"
          style={{ animation: 'spinOrbit 60s linear infinite', transformOrigin: 'center' }}
        />
        <circle
          cx="250"
          cy="250"
          r="100"
          stroke="rgba(53, 214, 194, 0.25)"
          strokeWidth="1.5"
        />

        {/* Network Connection Lines */}
        <g stroke="url(#cyanLine)" strokeWidth="1.2" opacity="0.65">
          <line x1="250" y1="250" x2="140" y2="120" />
          <line x1="250" y1="250" x2="360" y2="130" />
          <line x1="250" y1="250" x2="380" y2="340" />
          <line x1="250" y1="250" x2="130" y2="350" />
          <line x1="250" y1="250" x2="250" y2="70" />
          <line x1="250" y1="250" x2="250" y2="420" />
          {/* Secondary Inter-node Links */}
          <line x1="140" y1="120" x2="250" y2="70" strokeOpacity="0.4" strokeDasharray="3 3" />
          <line x1="250" y1="70" x2="360" y2="130" strokeOpacity="0.4" strokeDasharray="3 3" />
          <line x1="360" y1="130" x2="380" y2="340" strokeOpacity="0.4" strokeDasharray="3 3" />
          <line x1="380" y1="340" x2="250" y2="420" strokeOpacity="0.4" strokeDasharray="3 3" />
          <line x1="250" y1="420" x2="130" y2="350" strokeOpacity="0.4" strokeDasharray="3 3" />
          <line x1="130" y1="350" x2="140" y2="120" strokeOpacity="0.4" strokeDasharray="3 3" />
        </g>

        {/* Central Core: Academic Opportunity Hub */}
        <g transform="translate(250, 250)">
          <circle r="44" fill="#101927" stroke="var(--accent-cyan)" strokeWidth="2" filter="url(#glowCyan)" />
          <circle r="36" fill="#162233" />
          {/* Graduation Cap Core Symbol */}
          <path
            d="M-18 -6L0 -14L18 -6L0 2L-18 -6Z"
            fill="#35D6C2"
          />
          <path
            d="M-10 -2V10C-10 14 0 17 0 17C0 17 10 14 10 10V-2"
            stroke="#B8E879"
            strokeWidth="2.2"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M14 -4V8L18 10"
            stroke="#35D6C2"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>

        {/* Node 1 (Top Left): Hackathons & Coding */}
        <g transform="translate(140, 120)" className="network-node">
          <circle r="26" fill="#101927" stroke="rgba(53, 214, 194, 0.4)" strokeWidth="1.5" />
          <circle r="6" fill="#35D6C2" filter="url(#glowCyan)" />
          {/* Code Icon */}
          <path d="M-8 -3L-14 0L-8 3" stroke="#EDF3F8" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M8 -3L14 0L8 3" stroke="#EDF3F8" strokeWidth="1.8" strokeLinecap="round" />
          <text x="0" y="38" fill="#94A3B8" fontSize="11" fontFamily="'IBM Plex Mono', monospace" textAnchor="middle">
            HACKATHONS
          </text>
        </g>

        {/* Node 2 (Top Right): Research & Papers */}
        <g transform="translate(360, 130)" className="network-node">
          <circle r="26" fill="#101927" stroke="rgba(184, 232, 121, 0.4)" strokeWidth="1.5" />
          <circle r="6" fill="#B8E879" filter="url(#glowCyan)" />
          {/* Trophy Icon */}
          <path d="M-6 -7H6V-1C6 3 2 6 0 6C-2 6 -6 3 -6 -1V-7Z" stroke="#B8E879" strokeWidth="1.8" fill="none" />
          <path d="M-4 6H4V9H-4V6Z" stroke="#B8E879" strokeWidth="1.5" fill="#B8E879" />
          <text x="0" y="38" fill="#94A3B8" fontSize="11" fontFamily="'IBM Plex Mono', monospace" textAnchor="middle">
            COMPETITIONS
          </text>
        </g>

        {/* Node 3 (Bottom Right): Conferences & Keynotes */}
        <g transform="translate(380, 340)" className="network-node">
          <circle r="26" fill="#101927" stroke="rgba(53, 214, 194, 0.4)" strokeWidth="1.5" />
          <circle r="6" fill="#35D6C2" filter="url(#glowCyan)" />
          {/* Calendar Symbol */}
          <rect x="-8" y="-7" width="16" height="14" rx="2" stroke="#EDF3F8" strokeWidth="1.5" fill="none" />
          <line x1="-8" y1="-2" x2="8" y2="-2" stroke="#EDF3F8" strokeWidth="1.2" />
          <text x="0" y="38" fill="#94A3B8" fontSize="11" fontFamily="'IBM Plex Mono', monospace" textAnchor="middle">
            SYMPOSIUMS
          </text>
        </g>

        {/* Node 4 (Bottom Left): Student Communities */}
        <g transform="translate(130, 350)" className="network-node">
          <circle r="26" fill="#101927" stroke="rgba(184, 232, 121, 0.4)" strokeWidth="1.5" />
          <circle r="6" fill="#B8E879" filter="url(#glowCyan)" />
          {/* People / Community Icon */}
          <circle cx="0" cy="-4" r="3.5" stroke="#EDF3F8" strokeWidth="1.5" fill="none" />
          <path d="M-7 7C-7 4 -3 3 0 3C3 3 7 4 7 7" stroke="#EDF3F8" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <text x="0" y="38" fill="#94A3B8" fontSize="11" fontFamily="'IBM Plex Mono', monospace" textAnchor="middle">
            INTER-COLLEGE
          </text>
        </g>

        {/* Node 5 (Top Center Apex): Cross-Campus Institutions */}
        <g transform="translate(250, 70)">
          <circle r="18" fill="#162233" stroke="var(--border-active)" strokeWidth="1.2" />
          <circle r="4" fill="#35D6C2" />
          <text x="0" y="-14" fill="#35D6C2" fontSize="10" fontFamily="'IBM Plex Mono', monospace" textAnchor="middle">
            IITs • IISc • NITs • BITS
          </text>
        </g>

        {/* Node 6 (Bottom Center Apex) */}
        <g transform="translate(250, 420)">
          <circle r="16" fill="#162233" stroke="var(--border-subtle)" strokeWidth="1.2" />
          <circle r="4" fill="#B8E879" />
          <text x="0" y="24" fill="#94A3B8" fontSize="10" fontFamily="'IBM Plex Mono', monospace" textAnchor="middle">
            VERIFIED ACADEMIC CREDENTIALS
          </text>
        </g>

        {/* Pulsing Coordinates Dots */}
        <circle cx="190" cy="180" r="2.5" fill="#35D6C2" opacity="0.8" style={{ animation: 'pulseDot 3s ease-in-out infinite' }} />
        <circle cx="310" cy="190" r="2" fill="#B8E879" opacity="0.7" style={{ animation: 'pulseDot 4s ease-in-out infinite' }} />
        <circle cx="315" cy="300" r="2.5" fill="#35D6C2" opacity="0.8" style={{ animation: 'pulseDot 3.5s ease-in-out infinite' }} />
        <circle cx="180" cy="300" r="2" fill="#B8E879" opacity="0.7" style={{ animation: 'pulseDot 4.5s ease-in-out infinite' }} />
      </svg>

      <style>{`
        @keyframes spinOrbit {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulseDot {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.3); }
        }
        .network-node {
          transition: transform 0.3s ease;
          cursor: pointer;
        }
        .network-node:hover {
          transform: scale(1.08);
        }
      `}</style>
    </div>
  );
};

export default NetworkVisual;
