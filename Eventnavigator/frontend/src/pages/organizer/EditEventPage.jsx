import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { eventService } from '../../services/eventService';
import { categoryService } from '../../services/categoryService';
import { institutionService } from '../../services/institutionService';
import { useNotifications } from '../../context/NotificationContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { ArrowLeft, Save, Plus, Trash2 } from 'lucide-react';

const EditEventPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useNotifications();

  const [categories, setCategories] = useState([]);
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    shortDescription: '',
    description: '',
    categoryId: '',
    institutionId: '',
    mode: 'Offline',
    venue: '',
    city: '',
    state: '',
    mapUrl: '',
    meetingUrl: '',
    startDate: '',
    endDate: '',
    registrationStartDate: '',
    registrationDeadline: '',
    eligibilityCriteria: '',
    capacity: 100,
    fee: 0,
    contactEmail: '',
    contactPhone: '',
    posterUrl: '',
    tags: '',
    status: '',
  });

  const [schedule, setSchedule] = useState([]);

  useEffect(() => {
    const loadEventData = async () => {
      try {
        const [eventRes, catsRes, instsRes] = await Promise.all([
          eventService.getEventBySlugOrId(id),
          categoryService.getAllCategories(),
          institutionService.getAllInstitutions({ limit: 100 }),
        ]);

        const e = eventRes.data.event;
        setCategories(catsRes.data || []);
        setInstitutions(instsRes.data || []);

        setFormData({
          title: e.title || '',
          shortDescription: e.shortDescription || '',
          description: e.description || '',
          categoryId: e.category?._id || e.category || '',
          institutionId: e.institution?._id || e.institution || '',
          mode: e.mode || 'Offline',
          venue: e.venue || '',
          city: e.city || '',
          state: e.state || '',
          mapUrl: e.mapUrl || '',
          meetingUrl: e.meetingUrl || '',
          startDate: e.startDate ? new Date(e.startDate).toISOString().split('T')[0] : '',
          endDate: e.endDate ? new Date(e.endDate).toISOString().split('T')[0] : '',
          registrationStartDate: e.registrationStartDate
            ? new Date(e.registrationStartDate).toISOString().split('T')[0]
            : '',
          registrationDeadline: e.registrationDeadline
            ? new Date(e.registrationDeadline).toISOString().split('T')[0]
            : '',
          eligibilityCriteria: e.eligibilityCriteria || '',
          capacity: e.capacity || 100,
          fee: e.fee || 0,
          contactEmail: e.contactEmail || '',
          contactPhone: e.contactPhone || '',
          posterUrl: e.posterUrl || '',
          tags: Array.isArray(e.tags) ? e.tags.join(', ') : '',
          status: e.status || '',
        });

        setSchedule(e.schedule || []);
      } catch (err) {
        showToast('Failed to load event data', 'error');
      } finally {
        setLoading(false);
      }
    };

    loadEventData();
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleScheduleChange = (index, field, value) => {
    const updated = [...schedule];
    updated[index][field] = value;
    setSchedule(updated);
  };

  const addScheduleSlot = () => {
    setSchedule([...schedule, { time: '', title: '', speaker: '', description: '' }]);
  };

  const removeScheduleSlot = (index) => {
    setSchedule(schedule.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.endDate && formData.startDate && new Date(formData.endDate) < new Date(formData.startDate)) {
      showToast('End date cannot be earlier than start date', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...formData,
        capacity: Number(formData.capacity) || 100,
        fee: Number(formData.fee) || 0,
        category: formData.categoryId,
        institution: formData.institutionId,
        tags: typeof formData.tags === 'string'
          ? formData.tags.split(',').map((t) => t.trim()).filter(Boolean)
          : formData.tags,
        schedule: schedule.filter((s) => s.title && s.time),
        resubmit: formData.status === 'Rejected',
      };
      await eventService.updateEvent(id, payload);
      showToast(
        formData.status === 'Rejected'
          ? 'Event updated and resubmitted for admin approval!'
          : 'Event updated successfully!',
        'success'
      );
      navigate('/organizer/events');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading event specifications..." />;
  }

  return (
    <div style={{ maxWidth: '960px' }}>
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
        <h1>Edit Event Specifications</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
          Modify details, agendas, and schedules for &quot;{formData.title}&quot;.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Section 1: Core Details */}
        <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
            1. Core Specifications
          </h3>

          <div className="form-group">
            <label className="form-label">Event Title *</label>
            <input
              type="text"
              name="title"
              className="form-input"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid-2" style={{ gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Academic Category</label>
              <select
                name="categoryId"
                className="form-select"
                value={formData.categoryId}
                onChange={handleChange}
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Organizing Institution</label>
              <select
                name="institutionId"
                className="form-select"
                value={formData.institutionId}
                onChange={handleChange}
              >
                {institutions.map((i) => (
                  <option key={i._id} value={i._id}>
                    {i.name} ({i.city})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Short Preview Description</label>
            <input
              type="text"
              name="shortDescription"
              className="form-input"
              maxLength={250}
              value={formData.shortDescription}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Full Description *</label>
            <textarea
              name="description"
              className="form-textarea"
              rows={6}
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid-2" style={{ gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Event Poster Image URL</label>
              <input
                type="url"
                name="posterUrl"
                className="form-input"
                placeholder="https://..."
                value={formData.posterUrl}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Tags (comma separated)</label>
              <input
                type="text"
                name="tags"
                className="form-input"
                placeholder="Quantum, AI, Algorithms"
                value={formData.tags}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {/* Section 2: Mode, Location & Dates */}
        <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
            2. Mode &amp; Scheduling
          </h3>

          <div className="grid-3" style={{ gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Event Mode</label>
              <select name="mode" className="form-select" value={formData.mode} onChange={handleChange}>
                <option value="Offline">Offline (Campus)</option>
                <option value="Online">Online Virtual</option>
                <option value="Hybrid">Hybrid Mode</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">City</label>
              <input
                type="text"
                name="city"
                className="form-input"
                value={formData.city}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">State</label>
              <input
                type="text"
                name="state"
                className="form-input"
                value={formData.state}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="grid-2" style={{ gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Campus Venue</label>
              <input
                type="text"
                name="venue"
                className="form-input"
                value={formData.venue}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Map Directions Link</label>
              <input
                type="url"
                name="mapUrl"
                className="form-input"
                placeholder="https://maps.google.com/?q=..."
                value={formData.mapUrl}
                onChange={handleChange}
              />
            </div>
          </div>

          {formData.mode !== 'Offline' && (
            <div className="form-group">
              <label className="form-label">Virtual Meeting / Conference Link</label>
              <input
                type="url"
                name="meetingUrl"
                className="form-input"
                placeholder="https://zoom.us/j/... or Google Meet URL"
                value={formData.meetingUrl}
                onChange={handleChange}
              />
            </div>
          )}

          <div className="grid-2" style={{ gap: '1.25rem', marginTop: '0.5rem' }}>
            <div className="form-group">
              <label className="form-label">Start Date *</label>
              <input
                type="date"
                name="startDate"
                className="form-input"
                value={formData.startDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">End Date *</label>
              <input
                type="date"
                name="endDate"
                className="form-input"
                value={formData.endDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Registration Opens Date</label>
              <input
                type="date"
                name="registrationStartDate"
                className="form-input"
                value={formData.registrationStartDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Registration Deadline *</label>
              <input
                type="date"
                name="registrationDeadline"
                className="form-input"
                value={formData.registrationDeadline}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </div>

        {/* Section 3: Eligibility, Capacity & Contact */}
        <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
            3. Eligibility, Capacity &amp; Contact
          </h3>

          <div className="form-group">
            <label className="form-label">Eligibility Criteria</label>
            <textarea
              name="eligibilityCriteria"
              className="form-textarea"
              rows={2}
              value={formData.eligibilityCriteria}
              onChange={handleChange}
            />
          </div>

          <div className="grid-2" style={{ gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Capacity (Max Participants)</label>
              <input
                type="number"
                name="capacity"
                className="form-input"
                min="1"
                value={formData.capacity}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Registration Fee (₹ 0 for Free)</label>
              <input
                type="number"
                name="fee"
                className="form-input"
                min="0"
                value={formData.fee}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Contact Email</label>
              <input
                type="email"
                name="contactEmail"
                className="form-input"
                value={formData.contactEmail}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Contact Phone</label>
              <input
                type="tel"
                name="contactPhone"
                className="form-input"
                value={formData.contactPhone}
                onChange={handleChange}
              />
            </div>
          </div>

          {['Approved', 'Upcoming', 'Ongoing', 'Completed'].includes(formData.status) && (
            <div className="form-group" style={{ marginTop: '0.5rem' }}>
              <label className="form-label">Event Lifecycle Status</label>
              <select
                name="status"
                className="form-select"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Approved">Approved</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          )}
        </div>

        {/* Section 4: Schedule Timeline Builder */}
        <div className="card" style={{ padding: '2rem', marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>
              4. Event Schedule Itinerary
            </h3>
            <button
              type="button"
              onClick={addScheduleSlot}
              className="btn btn-outline btn-sm"
              style={{ gap: '4px' }}
            >
              <Plus size={14} />
              <span>Add Schedule Slot</span>
            </button>
          </div>

          {schedule.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No schedule slots added yet. Click &quot;Add Schedule Slot&quot; to outline your event itinerary.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {schedule.map((slot, index) => (
                <div
                  key={index}
                  style={{
                    padding: '1.25rem',
                    backgroundColor: 'var(--bg-secondary)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--accent-lime)' }}>
                      SESSION #{index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeScheduleSlot(index)}
                      style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="grid-3" style={{ gap: '1rem' }}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Time (e.g. 10:00 AM)"
                      value={slot.time}
                      onChange={(e) => handleScheduleChange(index, 'time', e.target.value)}
                      required
                    />
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Session Title"
                      value={slot.title}
                      onChange={(e) => handleScheduleChange(index, 'title', e.target.value)}
                      required
                    />
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Speaker / Presenter"
                      value={slot.speaker}
                      onChange={(e) => handleScheduleChange(index, 'speaker', e.target.value)}
                    />
                  </div>

                  <input
                    type="text"
                    className="form-input"
                    placeholder="Short Session Description"
                    value={slot.description}
                    onChange={(e) => handleScheduleChange(index, 'description', e.target.value)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <Link to="/organizer/events" className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} />
            <span>
              {saving
                ? 'Updating...'
                : formData.status === 'Rejected'
                ? 'Save & Resubmit for Approval'
                : 'Save Changes'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditEventPage;
