import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Globe, Users, ArrowUpRight } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';

const EventCard = ({ event }) => {
  if (!event) return null;

  const {
    title,
    slug,
    category,
    institution,
    mode,
    city,
    state,
    startDate,
    shortDescription,
    description,
    fee,
    capacity,
    registeredCount,
    status,
    posterUrl,
  } = event;

  const defaultPoster =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 300'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23080D16'/%3E%3Cstop offset='50%25' stop-color='%23101927'/%3E%3Cstop offset='100%25' stop-color='%23162233'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='600' height='300' fill='url(%23g)'/%3E%3Ccircle cx='480' cy='80' r='90' fill='none' stroke='%2335D6C2' stroke-opacity='0.18' stroke-width='1.5' stroke-dasharray='4 6'/%3E%3Ccircle cx='480' cy='80' r='50' fill='none' stroke='%23B8E879' stroke-opacity='0.22' stroke-width='1.5'/%3E%3Ccircle cx='480' cy='80' r='6' fill='%2335D6C2' fill-opacity='0.5'/%3E%3C/svg%3E";
  const displayPoster = posterUrl || defaultPoster;

  const formattedDate = new Date(startDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const isFree = !fee || fee === 0;

  return (
    <div
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        padding: 0,
        overflow: 'hidden',
        border: '1px solid var(--border-subtle)',
        transition: 'all var(--transition-normal)',
      }}
    >
      {/* Event Poster / Visual Header */}
      <div
        style={{
          position: 'relative',
          height: '180px',
          width: '100%',
          overflow: 'hidden',
          backgroundColor: 'var(--bg-secondary)',
        }}
      >
        <img
          src={displayPoster}
          alt={title}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform var(--transition-smooth)',
          }}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = defaultPoster;
          }}
        />
        {/* Dark subtle gradient overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(22, 34, 51, 0.95) 0%, rgba(8, 13, 22, 0.3) 60%, transparent 100%)',
          }}
        />

        {/* Top Badges */}
        <div
          style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
            right: '12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            zIndex: 2,
          }}
        >
          {category && (
            <span
              className="badge"
              style={{
                backgroundColor: 'rgba(8, 13, 22, 0.85)',
                color: category.color || 'var(--accent-cyan)',
                border: `1px solid ${category.color || 'var(--accent-cyan)'}40`,
                backdropFilter: 'blur(4px)',
              }}
            >
              {category.name}
            </span>
          )}

          <span
            className="badge"
            style={{
              backgroundColor: isFree ? 'rgba(184, 232, 121, 0.2)' : 'rgba(8, 13, 22, 0.85)',
              color: isFree ? 'var(--accent-lime)' : 'var(--text-primary)',
              border: `1px solid ${isFree ? 'var(--accent-lime)' : 'var(--border-subtle)'}`,
              backdropFilter: 'blur(4px)',
            }}
          >
            {isFree ? 'FREE' : `₹${fee}`}
          </span>
        </div>

        {/* Mode Tag */}
        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            left: '12px',
            zIndex: 2,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.78rem',
            color: 'var(--text-secondary)',
          }}
        >
          {mode === 'Online' ? (
            <Globe size={14} color="var(--accent-cyan)" />
          ) : (
            <MapPin size={14} color="var(--accent-lime)" />
          )}
          <span>{mode}</span>
          {city && <span>• {city}</span>}
        </div>

        {status && status !== 'Approved' && (
          <div style={{ position: 'absolute', bottom: '12px', right: '12px', zIndex: 2 }}>
            <StatusBadge status={status} />
          </div>
        )}
      </div>

      {/* Event Content Body */}
      <div
        style={{
          padding: '1.25rem 1.4rem',
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
        }}
      >
        {/* Date Row in IBM Plex Mono */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.8rem',
            color: 'var(--accent-cyan)',
            marginBottom: '0.6rem',
          }}
        >
          <Calendar size={14} />
          <span>{formattedDate}</span>
        </div>

        {/* Event Title */}
        <h3
          style={{
            fontSize: '1.15rem',
            lineHeight: '1.35',
            marginBottom: '0.5rem',
            color: 'var(--text-primary)',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {title}
        </h3>

        {/* Institution Name */}
        <div
          style={{
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
            marginBottom: '0.75rem',
            fontWeight: 500,
          }}
        >
          {institution?.name || 'Academic Institution'}
        </div>

        {/* Short Editorial Description */}
        <p
          style={{
            fontSize: '0.88rem',
            color: 'var(--text-secondary)',
            lineHeight: '1.5',
            marginBottom: '1.25rem',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            flex: 1,
          }}
        >
          {shortDescription || description}
        </p>

        {/* Footer row: Capacity & CTA */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '0.85rem',
            borderTop: '1px solid var(--border-subtle)',
            marginTop: 'auto',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
            }}
          >
            <Users size={14} />
            <span>
              {registeredCount || 0}
              {capacity ? ` / ${capacity}` : ''} registered
            </span>
          </div>

          <Link
            to={`/events/${slug || event._id}`}
            className="btn btn-outline btn-sm"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '0.35rem 0.8rem',
              fontSize: '0.82rem',
            }}
          >
            <span>Explore</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
