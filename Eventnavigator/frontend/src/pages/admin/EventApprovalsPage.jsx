import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { useNotifications } from '../../context/NotificationContext';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { CheckSquare, Check, X, Eye, Calendar, MapPin, Building, Globe } from 'lucide-react';

const EventApprovalsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [reviewModalEvent, setReviewModalEvent] = useState(null);
  const [reviewAction, setReviewAction] = useState('approve'); // 'approve' | 'reject'
  const [remarks, setRemarks] = useState('');
  const [processing, setProcessing] = useState(false);
  const { showToast } = useNotifications();

  const fetchPendingEvents = async () => {
    setLoading(true);
    try {
      const res = await adminService.getAllEvents({ status: 'Pending Approval' });
      setEvents(res.data || []);
    } catch (err) {
      console.error(err);
      showToast('Failed to load pending events', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingEvents();
  }, []);

  const openReviewModal = (event, action) => {
    setReviewModalEvent(event);
    setReviewAction(action);
    setRemarks(
      action === 'approve'
        ? 'Verified academic scope and inter-university eligibility.'
        : 'Event specifications do not meet academic accreditation guidelines.'
    );
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewModalEvent) return;

    setProcessing(true);
    try {
      await adminService.reviewEvent(reviewModalEvent._id, reviewAction, remarks);
      showToast(
        `Event successfully ${reviewAction === 'approve' ? 'Approved & Published' : 'Rejected'}!`,
        'success'
      );
      setReviewModalEvent(null);
      setSelectedEvent(null);
      fetchPendingEvents();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setProcessing(false);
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
          COMPLIANCE QUEUE
        </div>
        <h1>Event Approval Workflow</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
          Inspect submitted cross-campus events, verify eligibility guidelines, and approve them for discovery.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner text="Scanning pending submission records..." />
      ) : events.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="All Submissions Reviewed"
          description="There are currently zero pending event approvals in the compliance queue."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {events.map((evt) => (
            <div
              key={evt._id}
              className="card"
              style={{
                backgroundColor: 'var(--bg-card)',
                padding: '1.75rem',
                border: '1px solid rgba(250, 204, 21, 0.3)',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1.5rem',
              }}
            >
              <div style={{ flex: '1 1 400px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.5rem' }}>
                  <StatusBadge status={evt.status} />
                  <span
                    className="badge"
                    style={{
                      backgroundColor: 'rgba(53, 214, 194, 0.1)',
                      color: evt.category?.color || 'var(--accent-cyan)',
                      fontSize: '0.75rem',
                    }}
                  >
                    {evt.category?.name}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--accent-lime)' }}>
                    {evt.mode}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.3rem', marginBottom: '0.4rem', color: 'var(--text-primary)' }}>
                  {evt.title}
                </h3>

                <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  Submitted by: <strong>{evt.organizer?.name}</strong> ({evt.organizer?.email}) •{' '}
                  <strong>{evt.institution?.name}</strong>
                </div>

                <p
                  style={{
                    fontSize: '0.9rem',
                    color: 'var(--text-secondary)',
                    lineHeight: '1.5',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {evt.shortDescription || evt.description}
                </p>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '1.25rem',
                    marginTop: '0.75rem',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.78rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span>Start Date: {new Date(evt.startDate).toLocaleDateString()}</span>
                  <span>Deadline: {new Date(evt.registrationDeadline).toLocaleDateString()}</span>
                  <span>Capacity: {evt.capacity} students</span>
                  <span>Fee: {evt.fee === 0 ? 'FREE' : `₹${evt.fee}`}</span>
                </div>
              </div>

              {/* Review Buttons */}
              <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                <button
                  onClick={() => setSelectedEvent(evt)}
                  className="btn btn-secondary btn-sm"
                  style={{ gap: '6px' }}
                >
                  <Eye size={15} />
                  <span>Inspect</span>
                </button>

                <button
                  onClick={() => openReviewModal(evt, 'approve')}
                  className="btn btn-primary btn-sm"
                  style={{ gap: '6px' }}
                >
                  <Check size={15} />
                  <span>Approve</span>
                </button>

                <button
                  onClick={() => openReviewModal(evt, 'reject')}
                  className="btn btn-danger btn-sm"
                  style={{ gap: '6px' }}
                >
                  <X size={15} />
                  <span>Reject</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Inspect Event Modal */}
      {selectedEvent && (
        <Modal
          isOpen={!!selectedEvent}
          onClose={() => setSelectedEvent(null)}
          title={`Review Submission: ${selectedEvent.title}`}
          maxWidth="680px"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.92rem' }}>
            <div>
              <strong style={{ color: 'var(--accent-cyan)' }}>Organizer:</strong>{' '}
              {selectedEvent.organizer?.name} ({selectedEvent.organizer?.email})
            </div>
            <div>
              <strong style={{ color: 'var(--accent-cyan)' }}>Institution:</strong>{' '}
              {selectedEvent.institution?.name} ({selectedEvent.city}, {selectedEvent.state})
            </div>
            <div>
              <strong style={{ color: 'var(--accent-cyan)' }}>Mode:</strong> {selectedEvent.mode} •{' '}
              {selectedEvent.venue || 'Virtual'}
            </div>
            <div>
              <strong style={{ color: 'var(--accent-cyan)' }}>Dates:</strong>{' '}
              {new Date(selectedEvent.startDate).toLocaleDateString()} to{' '}
              {new Date(selectedEvent.endDate).toLocaleDateString()}
            </div>
            <div>
              <strong style={{ color: 'var(--accent-cyan)' }}>Eligibility:</strong>{' '}
              {selectedEvent.eligibilityCriteria}
            </div>
            <div>
              <strong style={{ color: 'var(--accent-cyan)' }}>Description:</strong>
              <p style={{ marginTop: '4px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                {selectedEvent.description}
              </p>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '0.75rem',
              marginTop: '1.5rem',
              borderTop: '1px solid var(--border-subtle)',
              paddingTop: '1rem',
            }}
          >
            <button
              onClick={() => openReviewModal(selectedEvent, 'reject')}
              className="btn btn-danger btn-sm"
            >
              Reject
            </button>
            <button
              onClick={() => openReviewModal(selectedEvent, 'approve')}
              className="btn btn-primary btn-sm"
            >
              Approve Event
            </button>
          </div>
        </Modal>
      )}

      {/* Action Decision Modal (Approve or Reject with Remarks) */}
      {reviewModalEvent && (
        <Modal
          isOpen={!!reviewModalEvent}
          onClose={() => setReviewModalEvent(null)}
          title={`Confirm Event ${reviewAction === 'approve' ? 'Approval' : 'Rejection'}`}
          maxWidth="520px"
        >
          <form onSubmit={handleReviewSubmit}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>
              You are about to {reviewAction} <strong>"{reviewModalEvent.title}"</strong>.
            </p>

            <div className="form-group">
              <label className="form-label">Reviewer Compliance Remarks</label>
              <textarea
                className="form-textarea"
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Remarks to be communicated to the organizer..."
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button
                type="button"
                onClick={() => setReviewModalEvent(null)}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`btn ${reviewAction === 'approve' ? 'btn-primary' : 'btn-danger'} btn-sm`}
                disabled={processing}
              >
                {processing ? 'Processing...' : `Confirm ${reviewAction === 'approve' ? 'Approval' : 'Rejection'}`}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default EventApprovalsPage;
