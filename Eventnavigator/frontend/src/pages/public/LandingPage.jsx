import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { eventService } from '../../services/eventService';
import { categoryService } from '../../services/categoryService';
import NetworkVisual from '../../components/events/NetworkVisual';
import EventCard from '../../components/events/EventCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import {
  Compass,
  ArrowRight,
  Code2,
  Cpu,
  Presentation,
  Trophy,
  BookOpen,
  Microscope,
  CheckCircle2,
  Calendar,
  Sparkles,
  School,
} from 'lucide-react';

const LandingPage = () => {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [eventsRes, catRes] = await Promise.all([
          eventService.getFeaturedEvents(),
          categoryService.getAllCategories(),
        ]);
        setFeaturedEvents(eventsRes.data || []);
        setCategories(catRes.data || []);
      } catch (err) {
        console.error('Failed to load landing data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const getCategoryIcon = (slug) => {
    switch (slug) {
      case 'hackathons':
        return Code2;
      case 'workshops':
        return Cpu;
      case 'seminars':
        return Presentation;
      case 'competitions':
        return Trophy;
      case 'conferences':
        return BookOpen;
      case 'research':
        return Microscope;
      default:
        return Sparkles;
    }
  };

  return (
    <div>
      {/* SECTION 2: HERO */}
      <section
        className="section"
        style={{
          minHeight: '85vh',
          display: 'flex',
          alignItems: 'center',
          backgroundColor: 'var(--bg-primary)',
          borderBottom: '1px solid var(--border-subtle)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Subtle grid background pattern */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(148, 163, 184, 0.05) 1px, transparent 0)',
            backgroundSize: '36px 36px',
            pointerEvents: 'none',
          }}
        />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '3rem',
              alignItems: 'center',
            }}
          >
            {/* Left Content */}
            <div style={{ maxWidth: '620px' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'rgba(53, 214, 194, 0.08)',
                  border: '1px solid rgba(53, 214, 194, 0.25)',
                  marginBottom: '1.5rem',
                }}
              >
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--accent-cyan)',
                  }}
                />
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.78rem',
                    color: 'var(--accent-cyan)',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                  }}
                >
                  ACADEMIC OPPORTUNITY NETWORK
                </span>
              </div>

              <h1
                style={{
                  marginBottom: '1.5rem',
                  lineHeight: '1.15',
                }}
              >
                Discover beyond your campus.
              </h1>

              <p
                style={{
                  fontSize: '1.15rem',
                  lineHeight: '1.6',
                  color: 'var(--text-secondary)',
                  marginBottom: '2.5rem',
                }}
              >
                Explore academic events, workshops and competitions from across colleges and universities.
                Connect with new communities and discover opportunities to grow.
              </p>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  alignItems: 'center',
                }}
              >
                <Link to="/discover" className="btn btn-primary btn-lg">
                  <span>Explore Events</span>
                  <ArrowRight size={18} />
                </Link>

                <Link to="/register/student" className="btn btn-secondary btn-lg">
                  <span>Join the Network</span>
                </Link>
              </div>

              {/* Verified academic stats counter strip */}
              <div
                style={{
                  display: 'flex',
                  gap: '2.5rem',
                  marginTop: '3.5rem',
                  paddingTop: '2rem',
                  borderTop: '1px solid var(--border-subtle)',
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '1.75rem',
                      fontWeight: 700,
                      color: 'var(--accent-cyan)',
                    }}
                  >
                    100%
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Verified Academic Events
                  </div>
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '1.75rem',
                      fontWeight: 700,
                      color: 'var(--accent-lime)',
                    }}
                  >
                    Nationwide
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Inter-University Reach
                  </div>
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '1.75rem',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                    }}
                  >
                    Zero
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Entertainment Clutter
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Academic Network Visual Attraction */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <NetworkVisual />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: FEATURED UPCOMING EVENTS */}
      <section
        className="section"
        id="featured-events"
        style={{
          backgroundColor: 'var(--bg-primary)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: '1rem',
              marginBottom: '3rem',
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.8rem',
                  color: 'var(--accent-cyan)',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  marginBottom: '0.5rem',
                }}
              >
                CURATED SELECTION
              </div>
              <h2>Find your next big thing.</h2>
            </div>
            <Link
              to="/discover"
              className="btn btn-outline btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <span>View All Events</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner text="Connecting to Academic Opportunity Index..." />
          ) : featuredEvents.length === 0 ? (
            <EmptyState
              title="No Upcoming Events Right Now"
              description="Platform administrators and verified organizers are preparing new symposiums and competitions."
              action={
                <Link to="/discover" className="btn btn-outline btn-sm">
                  Browse All Categories
                </Link>
              }
            />
          ) : (
            <div className="grid-3">
              {featuredEvents.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4: EXPLORE CATEGORIES */}
      <section
        className="section"
        id="categories"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 3.5rem auto' }}>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8rem',
                color: 'var(--accent-lime)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                marginBottom: '0.5rem',
              }}
            >
              ACADEMIC DOMAINS
            </div>
            <h2>Explore what interests you.</h2>
            <p style={{ marginTop: '0.75rem', fontSize: '1.05rem' }}>
              Filter premier collegiate opportunities by specialized learning tracks, hackathons, and research symposiums.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '1.5rem',
            }}
          >
            {categories.map((cat) => {
              const Icon = getCategoryIcon(cat.slug);
              return (
                <div
                  key={cat._id}
                  onClick={() => navigate(`/discover?category=${cat.slug}`)}
                  className="card"
                  style={{
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                    padding: '1.75rem',
                    backgroundColor: 'var(--bg-card)',
                  }}
                >
                  <div
                    style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'rgba(53, 214, 194, 0.08)',
                      border: `1px solid ${cat.color || 'var(--accent-cyan)'}35`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: cat.color || 'var(--accent-cyan)',
                    }}
                  >
                    <Icon size={24} />
                  </div>

                  <div>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '0.4rem', color: 'var(--text-primary)' }}>
                      {cat.name}
                    </h3>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                      {cat.description || 'Discover university programs in this category.'}
                    </p>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.8rem',
                      color: cat.color || 'var(--accent-cyan)',
                      marginTop: 'auto',
                    }}
                  >
                    <span>Explore Track</span>
                    <ArrowRight size={14} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: HOW IT WORKS */}
      <section
        className="section"
        id="how-it-works"
        style={{
          backgroundColor: 'var(--bg-primary)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 4rem auto' }}>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8rem',
                color: 'var(--accent-cyan)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                marginBottom: '0.5rem',
              }}
            >
              FOUR CONNECTED STEPS
            </div>
            <h2>From curiosity to opportunity.</h2>
            <p style={{ marginTop: '0.75rem', fontSize: '1.05rem' }}>
              A seamless, cross-institutional pathway designed to connect students with national academic horizons.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '1.5rem',
              position: 'relative',
            }}
          >
            {/* Step 1 */}
            <div
              className="card"
              style={{
                backgroundColor: 'var(--bg-card)',
                padding: '2rem 1.5rem',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '1rem',
                  fontWeight: 700,
                  color: 'var(--accent-cyan)',
                  marginBottom: '1rem',
                }}
              >
                01 // DISCOVER
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Find Events</h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                Search academic opportunities matching your research focus, technical stack, or competitive interests.
              </p>
            </div>

            {/* Step 2 */}
            <div
              className="card"
              style={{
                backgroundColor: 'var(--bg-card)',
                padding: '2rem 1.5rem',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '1rem',
                  fontWeight: 700,
                  color: 'var(--accent-lime)',
                  marginBottom: '1rem',
                }}
              >
                02 // EXPLORE
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Review Details</h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                Inspect verified agendas, faculty coordinators, eligibility parameters, venue coordinates, or virtual links.
              </p>
            </div>

            {/* Step 3 */}
            <div
              className="card"
              style={{
                backgroundColor: 'var(--bg-card)',
                padding: '2rem 1.5rem',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '1rem',
                  fontWeight: 700,
                  color: 'var(--accent-cyan)',
                  marginBottom: '1rem',
                }}
              >
                03 // REGISTER
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Instant Seat Lock</h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                Register securely with real-time capacity tracking, duplicate prevention, and instant confirmation alerts.
              </p>
            </div>

            {/* Step 4 */}
            <div
              className="card"
              style={{
                backgroundColor: 'var(--bg-card)',
                padding: '2rem 1.5rem',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '1rem',
                  fontWeight: 700,
                  color: 'var(--accent-lime)',
                  marginBottom: '1rem',
                }}
              >
                04 // PARTICIPATE
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Connect & Grow</h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                Attend across campuses, collaborate on peer solutions, earn verified awards, and download certificates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: CALL TO ACTION */}
      <section
        className="section"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          position: 'relative',
          overflow: 'hidden',
          textAlign: 'center',
          padding: '6rem 0',
        }}
      >
        {/* Glow backdrop */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '600px',
            height: '350px',
            background: 'radial-gradient(ellipse, rgba(53, 214, 194, 0.08) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div className="container" style={{ position: 'relative', zIndex: 2, maxWidth: '780px' }}>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.82rem',
              color: 'var(--accent-cyan)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              marginBottom: '1rem',
            }}
          >
            INTER-COLLEGE NETWORK
          </div>

          <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', marginBottom: '1.25rem' }}>
            Join the Academic Network
          </h2>

          <p
            style={{
              fontSize: '1.15rem',
              color: 'var(--text-secondary)',
              lineHeight: '1.6',
              marginBottom: '2.5rem',
            }}
          >
            Be a part of EventNavigator and never miss an important academic opportunity. Connect with students,
            professors, and symposium organizers across leading universities.
          </p>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '1.25rem',
            }}
          >
            <Link to="/register/student" className="btn btn-primary btn-lg">
              <span>Get Started as Student</span>
              <ArrowRight size={18} />
            </Link>

            <Link to="/register/organizer" className="btn btn-secondary btn-lg">
              <School size={18} color="var(--accent-lime)" />
              <span>Publish as Institution / Organizer</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
