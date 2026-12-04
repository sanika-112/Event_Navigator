import React, { useState, useEffect } from 'react';
import { institutionService } from '../../services/institutionService';
import { useNotifications } from '../../context/NotificationContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { Building2, Plus, Search, ExternalLink, Edit, Trash2 } from 'lucide-react';

const emptyInstitutionForm = {
  name: '',
  code: '',
  type: 'University',
  city: '',
  state: '',
  address: '',
  website: '',
  contactEmail: '',
  contactPhone: '',
  description: '',
};

const AdminInstitutionsPage = () => {
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingInstitution, setEditingInstitution] = useState(null);
  const [institutionToDelete, setInstitutionToDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { showToast } = useNotifications();

  const [formData, setFormData] = useState(emptyInstitutionForm);

  const fetchInstitutions = async () => {
    setLoading(true);
    try {
      const res = await institutionService.getAllInstitutions({ search, limit: 100 });
      setInstitutions(res.data || []);
    } catch (err) {
      console.error(err);
      showToast('Failed to load institutions', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstitutions();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchInstitutions();
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const openAddModal = () => {
    setEditingInstitution(null);
    setFormData(emptyInstitutionForm);
    setShowAddModal(true);
  };

  const openEditModal = (inst) => {
    setEditingInstitution(inst);
    setFormData({
      name: inst.name || '',
      code: inst.code || '',
      type: inst.type || 'University',
      city: inst.city || '',
      state: inst.state || '',
      address: inst.address || '',
      website: inst.website || '',
      contactEmail: inst.contactEmail || '',
      contactPhone: inst.contactPhone || '',
      description: inst.description || '',
    });
    setShowAddModal(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.city || !formData.state) {
      showToast('Please provide institution name, city, and state.', 'error');
      return;
    }

    setSaving(true);
    try {
      if (editingInstitution) {
        await institutionService.updateInstitution(editingInstitution._id, formData);
        showToast('Institution updated successfully!', 'success');
      } else {
        await institutionService.createInstitution(formData);
        showToast('New academic institution registered!', 'success');
      }
      setShowAddModal(false);
      setEditingInstitution(null);
      setFormData(emptyInstitutionForm);
      fetchInstitutions();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteInstitution = async () => {
    if (!institutionToDelete) return;
    setDeleting(true);
    try {
      await institutionService.deleteInstitution(institutionToDelete._id);
      showToast('Institution deactivated successfully', 'success');
      setInstitutionToDelete(null);
      fetchInstitutions();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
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
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              marginBottom: '0.35rem',
            }}
          >
            ACADEMIC CONSORTIUM
          </div>
          <h1>Institutions Directory</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Accredited universities, engineering institutes, and research colleges on the Academic Atlas.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="btn btn-primary"
          style={{ gap: '8px' }}
        >
          <Plus size={18} />
          <span>Add Institution</span>
        </button>
      </div>

      {/* Search Input */}
      <div style={{ marginBottom: '1.75rem', maxWidth: '400px' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <div style={{ position: 'relative', width: '100%' }}>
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
              placeholder="Search by name, city, or state..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-sm" style={{ height: '44px', padding: '0 1.15rem' }}>
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <LoadingSpinner text="Retrieving registered academic institutions..." />
      ) : institutions.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No Institutions Found"
          description="Register your first college or university to associate events."
          action={
            <button onClick={() => setShowAddModal(true)} className="btn btn-primary btn-sm">
              Add Institution
            </button>
          }
        />
      ) : (
        <div className="grid-2">
          {institutions.map((inst) => (
            <div
              key={inst._id}
              className="card"
              style={{
                backgroundColor: 'var(--bg-card)',
                padding: '1.75rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.85rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '8px',
                      backgroundColor: 'var(--bg-elevated)',
                      border: '1px solid var(--border-active)',
                      color: 'var(--accent-cyan)',
                      fontFamily: 'var(--font-mono)',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.85rem',
                    }}
                  >
                    {inst.code || 'UNI'}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}>{inst.name}</h3>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {inst.city}, {inst.state} • {inst.type}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {inst.website && (
                    <a
                      href={inst.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--accent-cyan)', display: 'flex', padding: '4px' }}
                      title="Visit Official Website"
                    >
                      <ExternalLink size={16} />
                    </a>
                  )}
                  <button
                    onClick={() => openEditModal(inst)}
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '4px 8px' }}
                    title="Edit Institution"
                  >
                    <Edit size={14} />
                  </button>
                  <button
                    onClick={() => setInstitutionToDelete(inst)}
                    className="btn btn-danger btn-sm"
                    style={{ padding: '4px 8px' }}
                    title="Deactivate Institution"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {inst.description && (
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  {inst.description}
                </p>
              )}

              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: '0.75rem',
                  borderTop: '1px solid var(--border-subtle)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.75rem',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span>Email: {inst.contactEmail || 'events@institution.ac.in'}</span>
                <span>Phone: {inst.contactPhone || 'N/A'}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Institution Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditingInstitution(null);
        }}
        title={editingInstitution ? 'Edit Academic Institution' : 'Register Academic Institution'}
      >
        <form onSubmit={handleAddSubmit}>
          <div className="form-group">
            <label className="form-label">Institution Name *</label>
            <input
              type="text"
              name="name"
              className="form-input"
              placeholder="e.g. Indian Institute of Technology Bombay"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Abbreviation / Code</label>
              <input
                type="text"
                name="code"
                className="form-input"
                placeholder="e.g. IITB"
                value={formData.code}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Institution Type</label>
              <select name="type" className="form-select" value={formData.type} onChange={handleChange}>
                <option value="University">University</option>
                <option value="Engineering Institute">Engineering Institute</option>
                <option value="Autonomous College">Autonomous College</option>
                <option value="Research Institution">Research Institution</option>
                <option value="Medical Institute">Medical Institute</option>
                <option value="Business School">Business School</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">City *</label>
              <input
                type="text"
                name="city"
                className="form-input"
                placeholder="Mumbai"
                value={formData.city}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">State *</label>
              <input
                type="text"
                name="state"
                className="form-input"
                placeholder="Maharashtra"
                value={formData.state}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Official Website URL</label>
            <input
              type="url"
              name="website"
              className="form-input"
              placeholder="https://..."
              value={formData.website}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Brief Description</label>
            <textarea
              name="description"
              className="form-textarea"
              rows={2}
              placeholder="Overview of academic programs and technical culture..."
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="btn btn-secondary btn-sm"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? 'Saving...' : editingInstitution ? 'Save Changes' : 'Register Institution'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={!!institutionToDelete}
        onClose={() => setInstitutionToDelete(null)}
        onConfirm={handleDeleteInstitution}
        title="Deactivate Institution"
        message={`Are you sure you want to deactivate "${institutionToDelete?.name}" from the active directory?`}
        confirmText="Deactivate"
        isDanger={true}
        loading={deleting}
      />
    </div>
  );
};

export default AdminInstitutionsPage;
