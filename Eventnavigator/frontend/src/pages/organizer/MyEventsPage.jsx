import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { eventService } from '../../services/eventService';
import { useNotifications } from '../../context/NotificationContext';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import {
  FolderKanban,
  PlusCircle,
  Users,
  Edit,
  Trash2,
  Trophy,
  ExternalLink,
  Search,
} from 'lucide-react';

const MyEventsPage = () => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [eventToDelete, setEventToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const { showToast } = useNotifications();

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await eventService.getOrganizerEvents();
      setEvents(res.data || []);
      setFilteredEvents(res.data || []);
    } catch (err) {
      console.error(err);
      showToast('Failed to load events', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    let result = events;
    if (search) {
      result = result.filter((e) => e.title.toLowerCase().includes(search.toLowerCase()));
    }
    if (statusFilter !== 'all') {
      result = result.filter((e) => e.status === statusFilter);
    }
    setFilteredEvents(result);
  }, [search, statusFilter, events]);

  const handleDeleteEvent = async () => {
    if (!eventToDelete) return;
    setDeleteLoading(true);
    try {
      await eventService.deleteEvent(eventToDelete._id);
      showToast('Event removed successfully', 'success');
      setEventToDelete(null);
      fetchEvents();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          marginBottom: '2rem',
        }}
      >
        <div>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.8rem',
              color: 'var(--accent-lime)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              marginBottom: '0.35rem',
            }}
          >
            ORGANIZER CATALOG
          </div>
          <h1>My Published Events</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Manage submission status, participant rosters, attendance, and published awards.
          </p>
        </div>

        <Link to="/organizer/events/new" className="btn btn-primary" style={{ gap: '8px' }}>
          <PlusCircle size={18} />
          <span>Create New Event</span>
        </Link>
      </div>

      {/* Search & Filter Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.75rem',
          alignItems: 'center',
        }}
      >
        <div style={{ position: 'relative', flex: '1 1 280px' }}>
          <Search
            size={18}
            style={{
              position: 'absolute',
              left: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
              pointerEvents: 'none',
            }}
          />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '42px' }}
            placeholder="Search your events by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ width: '220px' }}>
          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Event Statuses</option>
            <option value="Approved">Approved</option>
            <option value="Pending Approval">Pending Approval</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading events..." />
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No Matching Events Found"
          description="You have no events matching this search or filter criteria."
          action={
            <Link to="/organizer/events/new" className="btn btn-primary btn-sm">
              Create New Event
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {filteredEvents.map((evt) => (
            <div
              key={evt._id}
              className="card"
              style={{
                backgroundColor: 'var(--bg-card)',
                padding: '1.5rem',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1.25rem',
              }}
            >
              <div style={{ flex: '1 1 360px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.4rem' }}>
                  <StatusBadge status={evt.status} />
                  <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
                    {evt.category?.name}
                  </span>
                  <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-lime)' }}>
                    {evt.mode}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.4rem' }}>
                  <Link to={`/events/${evt.slug || evt._id}`} style={{ color: 'var(--text-primary)' }}>
                    {evt.title}
                  </Link>
                </h3>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '1.25rem',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span>Start: {new Date(evt.startDate).toLocaleDateString()}</span>
                  <span>
                    Enrolled: <strong style={{ color: 'var(--text-primary)' }}>{evt.registeredCount || 0}</strong> /{' '}
                    {evt.capacity}
                  </span>
                  <span>Fee: {evt.fee === 0 ? 'FREE' : `₹${evt.fee}`}</span>
                </div>
                {evt.status === 'Rejected' && evt.approvalInfo?.remarks && (
                  <div
                    style={{
                      marginTop: '0.6rem',
                      padding: '6px 10px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      color: '#fca5a5',
                      fontSize: '0.8rem',
                    }}
                  >
                    Reviewer Remarks: {evt.approvalInfo.remarks}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                <Link
                  to={`/organizer/events/${evt._id}/participants`}
                  className="btn btn-primary btn-sm"
                  style={{ gap: '6px' }}
                >
                  <Users size={15} />
                  <span>Participants ({evt.registeredCount || 0})</span>
                </Link>

                <Link
                  to={`/organizer/events/${evt._id}/results`}
                  className="btn btn-outline btn-sm"
                  style={{ gap: '6px' }}
                  title="Publish Results & Winners"
                >
                  <Trophy size={15} color="var(--accent-lime)" />
                  <span>Results</span>
                </Link>

                <Link
                  to={`/organizer/events/${evt._id}/edit`}
                  className="btn btn-secondary btn-sm"
                  title="Edit Event"
                >
                  <Edit size={15} />
                </Link>

                <button
                  onClick={() => setEventToDelete(evt)}
                  className="btn btn-danger btn-sm"
                  title="Delete Event"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={!!eventToDelete}
        onClose={() => setEventToDelete(null)}
        onConfirm={handleDeleteEvent}
        title="Delete Academic Event"
        message={`Are you sure you want to delete "${eventToDelete?.title}"? Events with active participants cannot be deleted.`}
        confirmText="Confirm Delete"
        isDanger={true}
        loading={deleteLoading}
      />
    </div>
  );
};

export default MyEventsPage;
