import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { registrationService } from '../../services/registrationService';
import { notificationService } from '../../services/notificationService';
import { certificateService } from '../../services/certificateService';
import { useNotifications } from '../../context/NotificationContext';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import {
  Users,
  Download,
  Search,
  Bell,
  Award,
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  Send,
} from 'lucide-react';

const ParticipantManagementPage = () => {
  const { eventId } = useParams();
  const { showToast } = useNotifications();

  const [participants, setParticipants] = useState([]);
  const [eventTitle, setEventTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Broadcast Modal State
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcasting, setBroadcasting] = useState(false);

  // Certificate Issuance State
  const [issuingCertificates, setIssuingCertificates] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);
  const [certType, setCertType] = useState('Participation');
  const [onlyAttended, setOnlyAttended] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);

  const fetchParticipants = async () => {
    setLoading(true);
    try {
      const res = await registrationService.getEventParticipants(eventId, {
        search,
        status: statusFilter,
      });
      setParticipants(res.data || []);
      if (res.meta?.eventTitle) {
        setEventTitle(res.meta.eventTitle);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load participants', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParticipants();
  }, [eventId, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchParticipants();
  };

  const handleAttendanceChange = async (regId, attendanceStatus) => {
    try {
      await registrationService.updateAttendance(regId, attendanceStatus);
      showToast(`Attendance marked as ${attendanceStatus}`, 'success');
      setParticipants((prev) =>
        prev.map((p) =>
          p._id === regId
            ? {
                ...p,
                attendanceStatus,
                registrationStatus: attendanceStatus === 'Present' ? 'Attended' : p.registrationStatus,
              }
            : p
        )
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcastTitle || !broadcastMessage) {
      showToast('Please provide both title and message', 'error');
      return;
    }
    setBroadcasting(true);
    try {
      await notificationService.broadcastNotification(eventId, broadcastTitle, broadcastMessage);
      showToast('Announcement sent to all registered participants!', 'success');
      setShowBroadcastModal(false);
      setBroadcastTitle('');
      setBroadcastMessage('');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBroadcasting(false);
    }
  };

  const handleIssueCertificates = async (e) => {
    if (e) e.preventDefault();
    setIssuingCertificates(true);
    try {
      const res = await certificateService.issueCertificates(eventId, certType, onlyAttended);
      showToast(res.message || 'Certificates successfully generated!', 'success');
      setShowCertModal(false);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIssuingCertificates(false);
    }
  };

  const handleExportCSV = async () => {
    setExportingCsv(true);
    try {
      const blobData = await registrationService.exportParticipantsCSV(eventId);
      const blob = blobData instanceof Blob ? blobData : new Blob([blobData], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const safeName = (eventTitle || eventId)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      link.setAttribute('download', `${safeName}-participants.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showToast('Participant roster exported as CSV', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to export CSV', 'error');
    } finally {
      setExportingCsv(false);
    }
  };

  return (
    <div>
      {/* Header */}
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
        <h1>Participant Management</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
          Event: <strong style={{ color: 'var(--text-primary)' }}>{eventTitle || 'Loading...'}</strong>
        </p>
      </div>

      {/* Action Toolbar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          marginBottom: '2rem',
          padding: '1.25rem',
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          {/* Authenticated CSV Export Button */}
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={exportingCsv}
            className="btn btn-outline btn-sm"
            style={{ gap: '6px' }}
          >
            <Download size={15} color="var(--accent-cyan)" />
            <span>{exportingCsv ? 'Exporting...' : 'Export Roster (CSV)'}</span>
          </button>

          {/* Broadcast Notification Button */}
          <button
            onClick={() => setShowBroadcastModal(true)}
            className="btn btn-secondary btn-sm"
            style={{ gap: '6px' }}
          >
            <Bell size={15} color="var(--accent-lime)" />
            <span>Send Participant Update</span>
          </button>

          {/* Issue Certificates Button */}
          <button
            onClick={() => setShowCertModal(true)}
            disabled={issuingCertificates}
            className="btn btn-outline btn-sm"
            style={{ gap: '6px' }}
          >
            <Award size={15} color="var(--accent-cyan)" />
            <span>Issue Certificates</span>
          </button>
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '8px' }}>
          <div style={{ position: 'relative', width: '240px' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '32px', height: '36px', fontSize: '0.85rem' }}
              placeholder="Search participants..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-sm">
            Search
          </button>
        </form>
      </div>

      {/* Status Filter Pills */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '1.5rem' }}>
        {['all', 'Registered', 'Attended', 'Waitlisted', 'Cancelled'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`btn ${statusFilter === st ? 'btn-primary' : 'btn-outline'} btn-sm`}
            style={{ fontSize: '0.8rem', padding: '4px 12px' }}
          >
            {st === 'all' ? 'All Participants' : st}
          </button>
        ))}
      </div>

      {/* Participants Table */}
      {loading ? (
        <LoadingSpinner text="Retrieving registered participants..." />
      ) : participants.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Registered Participants"
          description="There are currently no student registrations recorded under this filter."
        />
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    borderBottom: '1px solid var(--border-subtle)',
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.78rem',
                  }}
                >
                  <th style={{ padding: '12px 16px' }}>STUDENT NAME</th>
                  <th style={{ padding: '12px 16px' }}>INSTITUTION & ROLL</th>
                  <th style={{ padding: '12px 16px' }}>REGISTRATION DATE</th>
                  <th style={{ padding: '12px 16px' }}>STATUS</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>MARK ATTENDANCE</th>
                </tr>
              </thead>
              <tbody>
                {participants.map((reg) => {
                  const student = reg.student;
                  return (
                    <tr
                      key={reg._id}
                      style={{
                        borderBottom: '1px solid var(--border-subtle)',
                        transition: 'background-color var(--transition-fast)',
                      }}
                    >
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {student?.name || 'Registered Student'}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {student?.email} • {student?.phone || 'No phone'}
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                          {student?.institution?.name || 'Academic Scholar'}
                        </div>
                        <div style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                          {student?.department || 'N/A'} {student?.studentIdNumber ? `(${student.studentIdNumber})` : ''}
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px', fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        {new Date(reg.registrationDate).toLocaleDateString()}
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <StatusBadge status={reg.registrationStatus} />
                      </td>

                      {/* Real-time Attendance Controls */}
                      <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            onClick={() => handleAttendanceChange(reg._id, 'Present')}
                            title="Mark Present"
                            style={{
                              padding: '5px 10px',
                              borderRadius: '4px',
                              backgroundColor:
                                reg.attendanceStatus === 'Present'
                                  ? 'var(--accent-cyan)'
                                  : 'rgba(53, 214, 194, 0.1)',
                              color: reg.attendanceStatus === 'Present' ? '#050a12' : 'var(--accent-cyan)',
                              border: '1px solid var(--accent-cyan)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '0.78rem',
                              fontFamily: 'var(--font-mono)',
                            }}
                          >
                            <CheckCircle size={13} />
                            <span>Present</span>
                          </button>

                          <button
                            onClick={() => handleAttendanceChange(reg._id, 'Absent')}
                            title="Mark Absent"
                            style={{
                              padding: '5px 10px',
                              borderRadius: '4px',
                              backgroundColor:
                                reg.attendanceStatus === 'Absent'
                                  ? '#ef4444'
                                  : 'rgba(239, 68, 68, 0.1)',
                              color: reg.attendanceStatus === 'Absent' ? '#fff' : '#f87171',
                              border: '1px solid rgba(239, 68, 68, 0.4)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '0.78rem',
                              fontFamily: 'var(--font-mono)',
                            }}
                          >
                            <XCircle size={13} />
                            <span>Absent</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Broadcast Announcement Modal */}
      <Modal
        isOpen={showBroadcastModal}
        onClose={() => setShowBroadcastModal(false)}
        title="Send Announcement to Participants"
      >
        <form onSubmit={handleBroadcast}>
          <div className="form-group">
            <label className="form-label">Notification Title</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Schedule Update or Lab Setup Instructions"
              value={broadcastTitle}
              onChange={(e) => setBroadcastTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Message Details</label>
            <textarea
              className="form-textarea"
              rows={4}
              placeholder="Provide exact room allocations, repository links, or meeting access credentials..."
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button
              type="button"
              onClick={() => setShowBroadcastModal(false)}
              className="btn btn-secondary btn-sm"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={broadcasting}>
              <Send size={15} />
              <span>{broadcasting ? 'Broadcasting...' : 'Broadcast to All Participants'}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Issue Certificates Configuration Modal */}
      <Modal
        isOpen={showCertModal}
        onClose={() => setShowCertModal(false)}
        title="Issue Digital Certificates"
      >
        <form onSubmit={handleIssueCertificates}>
          <div className="form-group">
            <label className="form-label">Certificate Type</label>
            <select
              className="form-select"
              value={certType}
              onChange={(e) => setCertType(e.target.value)}
            >
              <option value="Participation">Certificate of Participation</option>
              <option value="Merit">Certificate of Merit</option>
              <option value="Winner">Winner Certificate</option>
              <option value="Runner Up">Runner Up Certificate</option>
              <option value="Coordinator">Coordinator Certificate</option>
            </select>
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              cursor: 'pointer',
              padding: '0.75rem 1rem',
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.88rem',
              color: 'var(--text-primary)',
            }}
          >
            <input
              type="checkbox"
              checked={onlyAttended}
              onChange={(e) => setOnlyAttended(e.target.checked)}
              style={{ width: '16px', height: '16px', accentColor: 'var(--accent-cyan)' }}
            />
            <span>Issue only to participants marked as Attended / Present</span>
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button
              type="button"
              onClick={() => setShowCertModal(false)}
              className="btn btn-secondary btn-sm"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={issuingCertificates}>
              <Award size={15} />
              <span>{issuingCertificates ? 'Issuing...' : 'Generate & Issue'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ParticipantManagementPage;
