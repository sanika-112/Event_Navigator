import React, { useState, useEffect } from 'react';
import { categoryService } from '../../services/categoryService';
import { useNotifications } from '../../context/NotificationContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { Layers, Plus, Edit, Trash2 } from 'lucide-react';

const emptyCategoryForm = {
  name: '',
  description: '',
  color: '#35D6C2',
  icon: 'Layers',
};

const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { showToast } = useNotifications();

  const [formData, setFormData] = useState(emptyCategoryForm);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await categoryService.getAllCategories();
      setCategories(res.data || []);
    } catch (err) {
      console.error(err);
      showToast('Failed to load categories', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openAddModal = () => {
    setEditingCategory(null);
    setFormData(emptyCategoryForm);
    setShowAddModal(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name || '',
      description: cat.description || '',
      color: cat.color || '#35D6C2',
      icon: cat.icon || 'Layers',
    });
    setShowAddModal(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      showToast('Category name is required', 'error');
      return;
    }

    setSaving(true);
    try {
      if (editingCategory) {
        await categoryService.updateCategory(editingCategory._id, formData);
        showToast('Academic category updated successfully!', 'success');
      } else {
        await categoryService.createCategory(formData);
        showToast('Academic category created successfully!', 'success');
      }
      setShowAddModal(false);
      setEditingCategory(null);
      setFormData(emptyCategoryForm);
      fetchCategories();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async () => {
    if (!categoryToDelete) return;
    setDeleting(true);
    try {
      await categoryService.deleteCategory(categoryToDelete._id);
      showToast('Category deactivated successfully', 'success');
      setCategoryToDelete(null);
      fetchCategories();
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
              color: 'var(--accent-cyan)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              marginBottom: '0.35rem',
            }}
          >
            DISCOVERY TAXONOMY
          </div>
          <h1>Academic Event Categories</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Configure and standardize collegiate event classifications and tracking domains.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="btn btn-primary"
          style={{ gap: '8px' }}
        >
          <Plus size={18} />
          <span>New Category</span>
        </button>
      </div>

      {loading ? (
        <LoadingSpinner text="Retrieving academic taxonomy..." />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No Categories Configured"
          description="Create your first academic event track."
        />
      ) : (
        <div className="grid-3">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="card"
              style={{
                backgroundColor: 'var(--bg-card)',
                padding: '1.5rem',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  className="badge"
                  style={{
                    backgroundColor: 'rgba(53, 214, 194, 0.08)',
                    color: cat.color || 'var(--accent-cyan)',
                    border: `1px solid ${cat.color || 'var(--accent-cyan)'}40`,
                  }}
                >
                  {cat.slug}
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div
                    style={{
                      width: '14px',
                      height: '14px',
                      borderRadius: '50%',
                      backgroundColor: cat.color || 'var(--accent-cyan)',
                    }}
                    title={`Color: ${cat.color}`}
                  />
                  <button
                    onClick={() => openEditModal(cat)}
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '4px 8px' }}
                    title="Edit Category"
                  >
                    <Edit size={13} />
                  </button>
                  <button
                    onClick={() => setCategoryToDelete(cat)}
                    className="btn btn-danger btn-sm"
                    style={{ padding: '4px 8px' }}
                    title="Deactivate Category"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <h3 style={{ fontSize: '1.2rem', color: 'var(--text-primary)' }}>{cat.name}</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                {cat.description || 'Verified academic domain track.'}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Category Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditingCategory(null);
        }}
        title={editingCategory ? 'Edit Academic Category' : 'Create Academic Category'}
      >
        <form onSubmit={handleAddSubmit}>
          <div className="form-group">
            <label className="form-label">Category Name *</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Hackathons, Symposia, Robotics..."
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              rows={2}
              placeholder="Scope and purpose of this academic event classification..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Accent Color Code</label>
              <input
                type="text"
                className="form-input"
                placeholder="#35D6C2"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Lucide Icon Identifier</label>
              <input
                type="text"
                className="form-input"
                placeholder="Code2, Trophy, Cpu, BookOpen"
                value={formData.icon}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
              />
            </div>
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
              {saving ? 'Saving...' : editingCategory ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={!!categoryToDelete}
        onClose={() => setCategoryToDelete(null)}
        onConfirm={handleDeleteCategory}
        title="Deactivate Category"
        message={`Are you sure you want to deactivate "${categoryToDelete?.name}"?`}
        confirmText="Deactivate"
        isDanger={true}
        loading={deleting}
      />
    </div>
  );
};

export default AdminCategoriesPage;
