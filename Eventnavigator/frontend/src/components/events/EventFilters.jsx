import React from 'react';
import { Search, X } from 'lucide-react';

const EventFilters = ({
  filters,
  categories = [],
  institutions = [],
  onFilterChange,
  onResetFilters,
}) => {
  const handleChange = (field, value) => {
    onFilterChange({ ...filters, [field]: value, page: 1 });
  };

  const hasActiveFilters = Boolean(
    filters.search ||
      (filters.category && filters.category !== 'all') ||
      (filters.institution && filters.institution !== 'all') ||
      (filters.mode && filters.mode !== 'all') ||
      (filters.feeType && filters.feeType !== 'all') ||
      filters.city
  );

  const filterFieldStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.45rem',
    minWidth: 0,
  };

  const labelStyle = {
    fontSize: '0.74rem',
    lineHeight: 1.2,
  };

  return (
    <div
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        padding: '1.35rem',
        marginBottom: '2rem',
      }}
    >
      {/* Search Input & Sort Top Bar */}
      <div className={`filters-top-bar ${hasActiveFilters ? 'has-clear' : ''}`}>
        <div style={{ position: 'relative', minWidth: 0 }}>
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
            placeholder="Search by event title, technology, topic (e.g., Quantum, VLSI, AI)..."
            value={filters.search || ''}
            onChange={(e) => handleChange('search', e.target.value)}
          />
        </div>

        {/* Sort Select */}
        <select
          className="form-select"
          aria-label="Sort events"
          value={filters.sort || 'date_asc'}
          onChange={(e) => handleChange('sort', e.target.value)}
        >
          <option value="date_asc">Date: Upcoming First</option>
          <option value="newest">Newly Published</option>
          <option value="popular">Most Popular</option>
          <option value="date_desc">Date: Latest First</option>
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="btn btn-outline btn-sm"
            style={{ height: '44px', padding: '0 1rem' }}
          >
            <X size={16} />
            <span>Clear Filters</span>
          </button>
        )}
      </div>

      {/* Filter Row: Category, Mode, Fee, Institution, City */}
      <div className="filters-grid">
        {/* Category */}
        <div style={filterFieldStyle}>
          <label className="form-label" style={labelStyle}>
            Category
          </label>
          <select
            className="form-select"
            value={filters.category || 'all'}
            onChange={(e) => handleChange('category', e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Event Mode */}
        <div style={filterFieldStyle}>
          <label className="form-label" style={labelStyle}>
            Event Mode
          </label>
          <select
            className="form-select"
            value={filters.mode || 'all'}
            onChange={(e) => handleChange('mode', e.target.value)}
          >
            <option value="all">All Modes</option>
            <option value="Online">Online Only</option>
            <option value="Offline">Offline (Campus)</option>
            <option value="Hybrid">Hybrid Mode</option>
          </select>
        </div>

        {/* Fee Type */}
        <div style={filterFieldStyle}>
          <label className="form-label" style={labelStyle}>
            Registration Fee
          </label>
          <select
            className="form-select"
            value={filters.feeType || 'all'}
            onChange={(e) => handleChange('feeType', e.target.value)}
          >
            <option value="all">Free & Paid</option>
            <option value="free">Free Events Only</option>
            <option value="paid">Paid Events</option>
          </select>
        </div>

        {/* Institution */}
        <div style={filterFieldStyle}>
          <label className="form-label" style={labelStyle}>
            Host Institution
          </label>
          <select
            className="form-select"
            value={filters.institution || 'all'}
            onChange={(e) => handleChange('institution', e.target.value)}
          >
            <option value="all">All Host Colleges</option>
            {institutions.map((i) => (
              <option key={i._id} value={i._id}>
                {i.code ? `[${i.code}] ${i.name}` : i.name}
              </option>
            ))}
          </select>
        </div>

        {/* City Filter */}
        <div style={filterFieldStyle}>
          <label className="form-label" style={labelStyle}>
            City / Location
          </label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. Mumbai, Bengaluru..."
            value={filters.city || ''}
            onChange={(e) => handleChange('city', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
};

export default EventFilters;
