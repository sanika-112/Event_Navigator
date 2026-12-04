import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { eventService } from '../../services/eventService';
import { categoryService } from '../../services/categoryService';
import { institutionService } from '../../services/institutionService';
import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import {
  Calendar,
  Clock,
  MapPin,
  Globe,
  Users,
  Shield,
  Plus,
  Trash2,
  Save,
  ArrowLeft,
  Info,
} from 'lucide-react';

const CreateEventPage = () => {
  const { user } = useAuth();
  const { showToast } = useNotifications();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [institutions, setInstitutions] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    shortDescription: '',
    description: '',
    categoryId: '',
    institutionId: user?.institution?._id || user?.institution || '',
    mode: 'Offline',
    venue: '',
    city: '',
    state: '',
    mapUrl: '',
    meetingUrl: '',
    startDate: '',
    endDate: '',
    registrationStartDate: new Date().toISOString().split('T')[0],
    registrationDeadline: '',
    eligibilityCriteria: 'Open to all matriculated college and university students with valid ID.',
    capacity: 100,
    fee: 0,
    contactEmail: user?.email || '',
    contactPhone: user?.phone || '',
    posterUrl: '',
    tags: '',
  });

  const [schedule, setSchedule] = useState([
    { time: '10:00 AM', title: 'Keynote & Inaugural Session', speaker: '', description: '' },
  ]);

  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const [catsRes, instsRes] = await Promise.all([
          categoryService.getAllCategories(),
          institutionService.getAllInstitutions({ limit: 100 }),
        ]);
        setCategories(catsRes.data || []);
        setInstitutions(instsRes.data || []);
        if (catsRes.data?.length > 0) {
          setFormData((prev) => ({ ...prev, categoryId: catsRes.data[0]._id }));
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadMetadata();
  }, []);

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
    if (!formData.title || !formData.description || !formData.categoryId || !formData.startDate || !formData.registrationDeadline) {
      showToast('Please fill in all mandatory event fields', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        schedule: schedule.filter((s) => s.title && s.time),
      };
      const res = await eventService.createEvent(payload);
      showToast(res.message || 'Event submitted successfully!', 'success');
      navigate('/organizer/events');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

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
        <h1>Publish New Academic Event</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
          Newly created organizer events are submitted for platform review and published to the Academic Atlas upon approval.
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
              placeholder="e.g. QuantumSys 2026: National Hackathon on Quantum Computing"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid-2" style={{ gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Academic Category *</label>
              <select
                name="categoryId"
                className="form-select"
                value={formData.categoryId}
                onChange={handleChange}
                required
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Organizing Institution *</label>
              <select
                name="institutionId"
                className="form-select"
                value={formData.institutionId}
                onChange={handleChange}
                required
              >
                <option value="">Select Host Institution</option>
                {institutions.map((i) => (
                  <option key={i._id} value={i._id}>
                    {i.name} ({i.city})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Short Summary (for event card preview)</label>
            <input
              type="text"
              name="shortDescription"
              className="form-input"
              maxLength={250}
              placeholder="Concise 1-2 sentence overview of the event..."
              value={formData.shortDescription}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Full Editorial Description *</label>
            <textarea
              name="description"
              className="form-textarea"
              rows={6}
              placeholder="Provide comprehensive details about problem tracks, workshops, speaker bios, and judging benchmarks..."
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
                placeholder="https://images.unsplash.com/..."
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
                placeholder="Quantum, AI, Algorithms, Robotics"
                value={formData.tags}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {/* Section 2: Mode, Dates & Logistics */}
        <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
            2. Mode & Scheduling
          </h3>

          <div className="grid-3" style={{ gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Event Mode *</label>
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
                placeholder="e.g. Mumbai"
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
                placeholder="e.g. Maharashtra"
                value={formData.state}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="grid-2" style={{ gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Campus Venue / Hall</label>
              <input
                type="text"
                name="venue"
                className="form-input"
                placeholder="e.g. VMCC Auditorium, IIT Bombay Campus"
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

          {/* Date Grid */}
          <div className="grid-2" style={{ gap: '1.25rem', marginTop: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Event Start Date *</label>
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
              <label className="form-label">Event End Date *</label>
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

        {/* Section 3: Eligibility & Capacity */}
        <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
            3. Eligibility, Capacity & Fees
          </h3>

          <div className="form-group">
            <label className="form-label">Eligibility Criteria</label>
            <textarea
              name="eligibilityCriteria"
              className="form-textarea"
              rows={2}
              placeholder="e.g. Open to all students currently matriculated in accredited technical universities..."
              value={formData.eligibilityCriteria}
              onChange={handleChange}
            />
          </div>

          <div className="grid-3" style={{ gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Participant Capacity *</label>
              <input
                type="number"
                name="capacity"
                className="form-input"
                min="1"
                value={formData.capacity}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Registration Fee (₹ 0 for Free) *</label>
              <input
                type="number"
                name="fee"
                className="form-input"
                min="0"
                value={formData.fee}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Contact Query Email</label>
              <input
                type="email"
                name="contactEmail"
                className="form-input"
                value={formData.contactEmail}
                onChange={handleChange}
              />
            </div>
          </div>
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
                  {schedule.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeScheduleSlot(index)}
                      style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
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
        </div>

        {/* Submit Action Bar */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <Link to="/organizer/events" className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            <Save size={18} />
            <span>{submitting ? 'Submitting to Atlas...' : 'Submit Event for Review'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateEventPage;
