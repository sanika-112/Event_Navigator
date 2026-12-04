import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { eventService } from '../../services/eventService';
import { registrationService } from '../../services/registrationService';
import { resultService } from '../../services/resultService';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import confetti from 'canvas-confetti';
import {
  Calendar,
  Clock,
  MapPin,
  Globe,
  Users,
  ShieldCheck,
  Mail,
  Phone,
  ArrowLeft,
  Trophy,
  Award,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  FileText,
} from 'lucide-react';

const EventDetailsPage = () => {
  const { slug } = useParams();
  const { user, isAuthenticated, isStudent, isOrganizer, isAdmin } = useAuth();
  const { showToast } = useNotifications();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [userRegistration, setUserRegistration] = useState(null);
  const [eventResult, setEventResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);

  useEffect(() => {
    const fetchEventData = async () => {
      setLoading(true);
      try {
        const res = await eventService.getEventBySlugOrId(slug);
        const eventData = res.data.event;
        setEvent(eventData);
        setUserRegistration(res.data.userRegistration);

        // If completed, fetch results if published
        if (eventData?.status === 'Completed') {
          try {
            const resultRes = await resultService.getEventResult(eventData._id);
            if (resultRes.data) {
              setEventResult(resultRes.data);
            }
          } catch {
            // Results may not be published yet
          }
        }
      } catch (err) {
        console.error('Failed to load event:', err.message);
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchEventData();
  }, [slug]);

  // Handle Registration
  const handleRegister = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/events/${slug}` } });
      return;
    }

    if (!isStudent) {
      showToast('Only student accounts can register as participants for academic events', 'error');
      return;
    }

    setRegistering(true);
    try {
      const res = await registrationService.registerForEvent(event._id);
      const regData = res.data;
      setUserRegistration(regData);

      if (regData?.registrationStatus === 'Registered') {
        setEvent((prev) => ({
          ...prev,
          registeredCount: (prev.registeredCount || 0) + 1,
        }));

        // Trigger Confetti Celebration
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#35D6C2', '#B8E879', '#ffffff'],
        });

        showToast('Registration Confirmed! You are now enrolled in this academic event.', 'success');
      } else {
        showToast(res.message || 'Event is at capacity. You have been added to the waitlist.', 'success');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setRegistering(false);
    }
  };

  // Handle Cancel Registration
  const handleCancelRegistration = async () => {
    if (!userRegistration) return;
    setCancelLoading(true);
    const wasConfirmed = userRegistration.registrationStatus === 'Registered';
    try {
      await registrationService.cancelRegistration(userRegistration._id, 'Student cancelled via portal');
      setUserRegistration(null);
      if (wasConfirmed) {
        setEvent((prev) => ({
          ...prev,
          registeredCount: Math.max(0, (prev.registeredCount || 1) - 1),
        }));
      }
      setShowCancelDialog(false);
      showToast('Registration cancelled successfully.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCancelLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LoadingSpinner text="Retrieving verified academic event specifications..." />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container" style={{ padding: '6rem 1rem', textAlign: 'center' }}>
        <h2>Academic Event Not Found</h2>
        <p style={{ margin: '1rem 0 2rem 0' }}>
          The requested event may be in draft mode or no longer active on the Academic Atlas.
        </p>
        <Link to="/discover" className="btn btn-primary">
          Back to Discover Events
        </Link>
      </div>
    );
  }

  const now = new Date();
  const isRegistrationNotStarted = event.registrationStartDate && new Date(event.registrationStartDate) > now;
  const isDeadlinePassed = new Date(event.registrationDeadline) < now;
  const isAtCapacity = event.capacity && (event.registeredCount || 0) >= event.capacity;
  const isFree = !event.fee || event.fee === 0;
  const isOwner = isOrganizer && event.organizer?._id === user?._id;
  const isSafeUrl = (url) => /^https?:\/\//i.test(url || '');

  const formattedStart = new Date(event.startDate).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const formattedEnd = new Date(event.endDate).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const formattedDeadline = new Date(event.registrationDeadline).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: '90vh', padding: '2.5rem 0 5rem 0' }}>
      <div className="container">
        {/* Breadcrumb Navigation */}
        <div style={{ marginBottom: '1.5rem' }}>
          <Link
            to="/discover"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.85rem',
              color: 'var(--text-secondary)',
            }}
          >
            <ArrowLeft size={16} />
            <span>BACK TO ACADEMIC ATLAS</span>
          </Link>
        </div>

        {/* Hero Banner Grid */}
        <div className="grid-sidebar" style={{ gap: '2.5rem', marginBottom: '3rem' }}>
          {/* Left Column: Event Title, Details, Posters */}
          <div>
            {/* Meta Tags Bar */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                alignItems: 'center',
                marginBottom: '1rem',
              }}
            >
              {event.category && (
                <span
                  className="badge"
                  style={{
                    backgroundColor: 'rgba(53, 214, 194, 0.1)',
                    color: event.category.color || 'var(--accent-cyan)',
                    border: `1px solid ${event.category.color || 'var(--accent-cyan)'}40`,
                  }}
                >
                  {event.category.name}
                </span>
              )}
              <span
                className="badge"
                style={{
                  backgroundColor: 'rgba(184, 232, 121, 0.1)',
                  color: 'var(--accent-lime)',
                  border: '1px solid rgba(184, 232, 121, 0.3)',
                }}
              >
                {event.mode}
              </span>
              <StatusBadge status={event.status} />
            </div>

            {/* Title */}
            <h1
              style={{
                fontSize: 'clamp(2rem, 3.5vw, 2.75rem)',
                lineHeight: '1.2',
                marginBottom: '1rem',
                color: 'var(--text-primary)',
              }}
            >
              {event.title}
            </h1>

            {/* Host Institution Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '0.75rem 1rem',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)',
                marginBottom: '1.75rem',
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '6px',
                  backgroundColor: 'var(--bg-elevated)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent-cyan)',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  fontFamily: 'var(--font-mono)',
                  flexShrink: 0,
                }}
              >
                {event.institution?.code || 'INST'}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                  {event.institution?.name}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {event.institution?.city}, {event.institution?.state} • {event.institution?.type}
                </div>
              </div>
            </div>

            {/* Event Poster Visual */}
            {event.posterUrl && (
              <div
                style={{
                  width: '100%',
                  maxHeight: '420px',
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  border: '1px solid var(--border-subtle)',
                  marginBottom: '2rem',
                }}
              >
                <img
                  src={event.posterUrl}
                  alt={event.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            )}

            {/* Description Tab Body */}
            <div
              className="card"
              style={{
                backgroundColor: 'var(--bg-card)',
                padding: '2rem',
                marginBottom: '2rem',
              }}
            >
              <h3 style={{ fontSize: '1.3rem', marginBottom: '1.25rem', color: 'var(--text-primary)' }}>
                About This Academic Event
              </h3>
              <p
                style={{
                  color: 'var(--text-primary)',
                  fontSize: '1rem',
                  lineHeight: '1.75',
                  whiteSpace: 'pre-line',
                }}
              >
                {event.description}
              </p>

              {/* Eligibility Box */}
              <div
                style={{
                  marginTop: '2rem',
                  padding: '1.25rem',
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-sm)',
                  borderLeft: '4px solid var(--accent-cyan)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                    color: 'var(--accent-cyan)',
                    marginBottom: '0.4rem',
                    textTransform: 'uppercase',
                  }}
                >
                  <ShieldCheck size={16} />
                  <span>Eligibility & Prerequisites</span>
                </div>
                <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', margin: 0 }}>
                  {event.eligibilityCriteria}
                </p>
              </div>

              {/* Event Tags */}
              {event.tags && event.tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '1.5rem' }}>
                  {event.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="tag"
                      style={{
                        fontSize: '0.75rem',
                        fontFamily: 'var(--font-mono)',
                        padding: '3px 8px',
                        backgroundColor: 'var(--bg-elevated)',
                        color: 'var(--text-secondary)',
                        borderRadius: '4px',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Event Schedule Timeline */}
            {event.schedule && event.schedule.length > 0 && (
              <div
                className="card"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  padding: '2rem',
                  marginBottom: '2rem',
                }}
              >
                <h3 style={{ fontSize: '1.3rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
                  Event Schedule & Itinerary
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {event.schedule.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '140px 1fr',
                        gap: '1rem',
                        paddingBottom: '1.25rem',
                        borderBottom:
                          idx < event.schedule.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                      }}
                    >
                      <div
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.82rem',
                          color: 'var(--accent-lime)',
                        }}
                      >
                        {item.time}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.98rem', color: 'var(--text-primary)' }}>
                          {item.title}
                        </div>
                        {item.speaker && (
                          <div
                            style={{
                              fontSize: '0.82rem',
                              color: 'var(--accent-cyan)',
                              fontFamily: 'var(--font-mono)',
                              margin: '2px 0 4px 0',
                            }}
                          >
                            Presenter / Chair: {item.speaker}
                          </div>
                        )}
                        {item.description && (
                          <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                            {item.description}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Published Results & Winners Section (If Completed) */}
            {eventResult && (
              <div
                className="card"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  padding: '2rem',
                  border: '1px solid var(--accent-cyan)',
                  boxShadow: 'var(--shadow-cyan)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.25rem' }}>
                  <Trophy size={24} color="var(--accent-cyan)" />
                  <h3 style={{ fontSize: '1.3rem', color: 'var(--text-primary)' }}>
                    Official Results & Winners Announcement
                  </h3>
                </div>

                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.6' }}>
                  {eventResult.summary}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {eventResult.winners?.map((w, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '1rem 1.25rem',
                        backgroundColor: 'var(--bg-secondary)',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-subtle)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.35rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span
                          className="badge"
                          style={{
                            backgroundColor:
                              w.position === 'First'
                                ? 'rgba(250, 204, 21, 0.15)'
                                : 'rgba(53, 214, 194, 0.15)',
                            color: w.position === 'First' ? '#facc15' : 'var(--accent-cyan)',
                            border: `1px solid ${
                              w.position === 'First' ? '#facc15' : 'var(--accent-cyan)'
                            }`,
                          }}
                        >
                          {w.position} Position
                        </span>
                        {w.prize && (
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--accent-lime)' }}>
                            {w.prize}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {w.title}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        Recipient: <strong>{w.participantName}</strong> • {w.institution}
                      </div>
                      {w.remarks && (
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                          "{w.remarks}"
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Registration Card & Logistics Box */}
          <div style={{ position: 'sticky', top: '90px' }}>
            <div
              className="card"
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-active)',
                padding: '2rem 1.75rem',
                boxShadow: 'var(--shadow-lg)',
              }}
            >
              {/* Fee and Mode Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginBottom: '1.5rem',
                  paddingBottom: '1.25rem',
                  borderBottom: '1px solid var(--border-subtle)',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                    ENTRY FEE
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontSize: '1.8rem',
                      fontWeight: 700,
                      color: isFree ? 'var(--accent-lime)' : 'var(--text-primary)',
                    }}
                  >
                    {isFree ? 'FREE' : `₹${event.fee}`}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                    CAPACITY
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', color: 'var(--accent-cyan)' }}>
                    {event.registeredCount || 0} / {event.capacity || 'Unlimited'}
                  </div>
                </div>
              </div>

              {/* Action Button Strip */}
              <div style={{ marginBottom: '1.75rem' }}>
                {userRegistration ? (
                  <div>
                    <div
                      style={{
                        padding: '12px',
                        backgroundColor:
                          userRegistration.registrationStatus === 'Waitlisted'
                            ? 'rgba(250, 204, 21, 0.1)'
                            : 'rgba(53, 214, 194, 0.1)',
                        border: `1px solid ${
                          userRegistration.registrationStatus === 'Waitlisted' ? '#facc15' : 'var(--accent-cyan)'
                        }`,
                        borderRadius: 'var(--radius-sm)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        marginBottom: '1rem',
                      }}
                    >
                      <CheckCircle2
                        size={20}
                        color={userRegistration.registrationStatus === 'Waitlisted' ? '#facc15' : 'var(--accent-cyan)'}
                      />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                          {userRegistration.registrationStatus === 'Waitlisted'
                            ? 'On Event Waitlist'
                            : userRegistration.registrationStatus === 'Attended'
                            ? 'Attendance Verified'
                            : 'Registration Confirmed'}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          Status: {userRegistration.registrationStatus}
                        </div>
                      </div>
                    </div>

                    {['Registered', 'Waitlisted'].includes(userRegistration.registrationStatus) && (
                      <button
                        onClick={() => setShowCancelDialog(true)}
                        className="btn btn-outline"
                        style={{ width: '100%', borderColor: 'rgba(239, 68, 68, 0.4)', color: '#f87171' }}
                      >
                        {userRegistration.registrationStatus === 'Waitlisted'
                          ? 'Leave Waitlist'
                          : 'Cancel My Registration'}
                      </button>
                    )}
                  </div>
                ) : isOwner || isAdmin ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <Link
                      to={`/organizer/events/${event._id}/participants`}
                      className="btn btn-primary"
                      style={{ width: '100%' }}
                    >
                      <Users size={16} />
                      <span>Manage Participants ({event.registeredCount || 0})</span>
                    </Link>
                    <Link
                      to={`/organizer/events/${event._id}/edit`}
                      className="btn btn-secondary"
                      style={{ width: '100%' }}
                    >
                      Edit Event Details
                    </Link>
                  </div>
                ) : isRegistrationNotStarted ? (
                  <button className="btn btn-secondary" style={{ width: '100%' }} disabled>
                    Opens on {new Date(event.registrationStartDate).toLocaleDateString()}
                  </button>
                ) : isDeadlinePassed ? (
                  <button className="btn btn-secondary" style={{ width: '100%' }} disabled>
                    Registration Closed (Deadline Passed)
                  </button>
                ) : event.status === 'Completed' ? (
                  <button className="btn btn-secondary" style={{ width: '100%' }} disabled>
                    Event Completed
                  </button>
                ) : event.status === 'Cancelled' ? (
                  <button className="btn btn-secondary" style={{ width: '100%' }} disabled>
                    Event Cancelled
                  </button>
                ) : (
                  <button
                    onClick={handleRegister}
                    disabled={registering}
                    className={`btn ${isAtCapacity ? 'btn-secondary' : 'btn-primary'}`}
                    style={{ width: '100%', padding: '0.9rem 1.25rem', fontSize: '1rem' }}
                  >
                    {registering
                      ? 'Securing your seat...'
                      : !isAuthenticated
                      ? 'Login to Register'
                      : isAtCapacity
                      ? 'Join Waitlist'
                      : 'Register for Event'}
                  </button>
                )}
              </div>

              {/* Logistics Details List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.88rem' }}>
                {/* Date */}
                <div style={{ display: 'flex', gap: '12px' }}>
                  <Calendar size={18} color="var(--accent-cyan)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Event Dates</div>
                    <div style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                      {formattedStart} {formattedStart !== formattedEnd && `– ${formattedEnd}`}
                    </div>
                  </div>
                </div>

                {/* Registration Deadline */}
                <div style={{ display: 'flex', gap: '12px' }}>
                  <Clock size={18} color="var(--accent-lime)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Registration Closes</div>
                    <div style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                      {formattedDeadline}
                    </div>
                  </div>
                </div>

                {/* Venue / Meeting Details */}
                <div style={{ display: 'flex', gap: '12px' }}>
                  {event.mode === 'Online' ? (
                    <Globe size={18} color="var(--accent-cyan)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  ) : (
                    <MapPin size={18} color="var(--accent-lime)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  )}
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {event.mode === 'Online' ? 'Virtual Access' : 'Campus Venue'}
                    </div>
                    <div style={{ color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                      {event.venue || 'To be communicated to registered scholars'}
                      {(event.city || event.state) && (
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {[event.city, event.state].filter(Boolean).join(', ')}
                        </div>
                      )}
                    </div>

                    {/* External Map Directions Link */}
                    {isSafeUrl(event.mapUrl) && (
                      <a
                        href={event.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          color: 'var(--accent-cyan)',
                          fontSize: '0.78rem',
                          fontFamily: 'var(--font-mono)',
                          marginTop: '4px',
                        }}
                      >
                        <span>Open Directions Map</span>
                        <ExternalLink size={12} />
                      </a>
                    )}

                    {/* Online Meeting Link (Authorized for registered users) */}
                    {event.mode !== 'Offline' && isSafeUrl(event.meetingUrl) && userRegistration && (
                      <a
                        href={event.meetingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          color: 'var(--accent-lime)',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          marginTop: '6px',
                        }}
                      >
                        <span>Join Live Video Meeting</span>
                        <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                </div>

                {/* Contact Email & Phone */}
                {(event.contactEmail || event.contactPhone) && (
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <Mail size={18} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Support & Queries</div>
                      {event.contactEmail && (
                        <div>
                          <a
                            href={`mailto:${event.contactEmail}`}
                            style={{ color: 'var(--accent-cyan)', fontSize: '0.82rem', fontFamily: 'var(--font-mono)' }}
                          >
                            {event.contactEmail}
                          </a>
                        </div>
                      )}
                      {event.contactPhone && (
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
                          {event.contactPhone}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog for Cancellation */}
      <ConfirmationDialog
        isOpen={showCancelDialog}
        onClose={() => setShowCancelDialog(false)}
        onConfirm={handleCancelRegistration}
        title="Cancel Event Registration"
        message={`Are you sure you want to cancel your seat for "${event.title}"? Your spot will be released to waitlisted students.`}
        confirmText="Yes, Cancel Registration"
        isDanger={true}
        loading={cancelLoading}
      />
    </div>
  );
};

export default EventDetailsPage;
