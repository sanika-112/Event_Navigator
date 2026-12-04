import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { resultService } from '../../services/resultService';
import { eventService } from '../../services/eventService';
import { useNotifications } from '../../context/NotificationContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Trophy, Plus, Trash2, Save, ArrowLeft, Award } from 'lucide-react';
import confetti from 'canvas-confetti';

const PublishResultsPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useNotifications();

  const [event, setEvent] = useState(null);
  const [summary, setSummary] = useState('');
  const [announcementNotes, setAnnouncementNotes] = useState('');
  const [winners, setWinners] = useState([
    {
      position: 'First',
      title: 'First Place Project Winner',
      participantName: '',
      institution: '',
      prize: 'Gold Trophy & Citation',
      remarks: '',
    },
  ]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadEventAndResult = async () => {
      try {
        const [eventRes, resultRes] = await Promise.allSettled([
          eventService.getEventBySlugOrId(eventId),
          resultService.getEventResult(eventId),
        ]);

        if (eventRes.status === 'fulfilled') {
          setEvent(eventRes.value.data.event);
        }

        if (resultRes.status === 'fulfilled' && resultRes.value.data) {
          const r = resultRes.value.data;
          setSummary(r.summary || '');
          setAnnouncementNotes(r.announcementNotes || '');
          if (r.winners?.length > 0) {
            setWinners(r.winners);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadEventAndResult();
  }, [eventId]);

  const handleWinnerChange = (index, field, value) => {
    const updated = [...winners];
    updated[index][field] = value;
    setWinners(updated);
  };

  const addWinner = () => {
    setWinners([
      ...winners,
      {
        position: 'Second',
        title: '',
        participantName: '',
        institution: '',
        prize: '',
        remarks: '',
      },
    ]);
  };

  const removeWinner = (index) => {
    setWinners(winners.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!summary || winners.some((w) => !w.title || !w.participantName)) {
      showToast('Please provide a summary and ensure all winner rows have a title and participant name.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await resultService.publishResult(eventId, {
        summary,
        announcementNotes,
        winners,
      });

      confetti({
        particleCount: 100,
        spread: 70,
        colors: ['#facc15', '#35D6C2', '#B8E879'],
      });

      showToast('Official event results published! Participants have been notified.', 'success');
      navigate(`/events/${event?.slug || eventId}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Retrieving event details and existing results..." />;
  }

  return (
    <div style={{ maxWidth: '880px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <Link
          to="/organizer/events"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.82rem',
            color: 'var(--text-secondary)',
            marginBottom: '0.75rem',
          }}
        >
          <ArrowLeft size={16} />
          <span>BACK TO MY EVENTS</span>
        </Link>
        <h1>Publish Event Results & Winners</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
          Event: <strong style={{ color: 'var(--text-primary)' }}>{event?.title}</strong>
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Results Summary Box */}
        <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', color: 'var(--text-primary)' }}>
            1. Concluding Summary & Remarks
          </h3>

          <div className="form-group">
            <label className="form-label">Official Valedictory Summary *</label>
            <textarea
              className="form-textarea"
              rows={4}
              placeholder="e.g. The national symposium concluded with rigorous project evaluations from 32 participating colleges..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Certificate & Follow-up Instructions</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Certificates of achievement are now available in student dashboards."
              value={announcementNotes}
              onChange={(e) => setAnnouncementNotes(e.target.value)}
            />
          </div>
        </div>

        {/* Winners List Builder */}
        <div className="card" style={{ padding: '2rem', marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Trophy size={20} color="var(--accent-lime)" />
              <span>2. Award Positions & Winners</span>
            </h3>
            <button
              type="button"
              onClick={addWinner}
              className="btn btn-outline btn-sm"
              style={{ gap: '4px' }}
            >
              <Plus size={14} />
              <span>Add Winner Slot</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {winners.map((winner, index) => (
              <div
                key={index}
                style={{
                  padding: '1.5rem',
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ width: '180px' }}>
                    <select
                      className="form-select"
                      style={{ height: '36px', fontSize: '0.85rem' }}
                      value={winner.position}
                      onChange={(e) => handleWinnerChange(index, 'position', e.target.value)}
                    >
                      <option value="First">First Place (Gold)</option>
                      <option value="Second">Second Place (Silver)</option>
                      <option value="Third">Third Place (Bronze)</option>
                      <option value="Runner Up">Runner Up</option>
                      <option value="Consolation">Consolation Prize</option>
                      <option value="Special Mention">Special Mention</option>
                    </select>
                  </div>

                  {winners.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeWinner(index)}
                      style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>

                <div className="grid-2" style={{ gap: '1rem' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>
                      Project / Paper Title *
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Autonomous Robotic Drone System"
                      value={winner.title}
                      onChange={(e) => handleWinnerChange(index, 'title', e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>
                      Student / Team Lead Name *
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Aarav Patel"
                      value={winner.participantName}
                      onChange={(e) => handleWinnerChange(index, 'participantName', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid-2" style={{ gap: '1rem' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>
                      Represented Institution
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. IIT Bombay / DTU"
                      value={winner.institution}
                      onChange={(e) => handleWinnerChange(index, 'institution', e.target.value)}
                    />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>
                      Prize / Citation
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Gold Trophy & ₹25,000 Cash Prize"
                      value={winner.prize}
                      onChange={(e) => handleWinnerChange(index, 'prize', e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>
                    Jury Citation / Remarks
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Outstanding algorithmic benchmark results on simulated quantum noise harnesses."
                    value={winner.remarks}
                    onChange={(e) => handleWinnerChange(index, 'remarks', e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <Link to="/organizer/events" className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            <Trophy size={18} />
            <span>{submitting ? 'Publishing Results...' : 'Publish Official Results'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default PublishResultsPage;
