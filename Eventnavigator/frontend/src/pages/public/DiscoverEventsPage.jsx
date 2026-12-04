import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { eventService } from '../../services/eventService';
import { categoryService } from '../../services/categoryService';
import { institutionService } from '../../services/institutionService';
import EventCard from '../../components/events/EventCard';
import EventFilters from '../../components/events/EventFilters';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { Compass, ChevronLeft, ChevronRight } from 'lucide-react';

const DiscoverEventsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Initialize filters from URL query parameters
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || 'all',
    mode: searchParams.get('mode') || 'all',
    institution: searchParams.get('institution') || 'all',
    city: searchParams.get('city') || '',
    feeType: searchParams.get('feeType') || 'all',
    sort: searchParams.get('sort') || 'date_asc',
    page: parseInt(searchParams.get('page') || '1', 10),
  });

  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [institutions, setInstitutions] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);

  // Load Categories & Institutions once
  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const [catsRes, instsRes] = await Promise.all([
          categoryService.getAllCategories(),
          institutionService.getAllInstitutions({ limit: 100 }),
        ]);
        setCategories(catsRes.data || []);
        setInstitutions(instsRes.data || []);
      } catch (err) {
        console.error('Failed to load filter metadata:', err);
      }
    };
    loadMetadata();
  }, []);

  // Sync filters when URL query params change externally (e.g. clicking Footer/Navbar links)
  useEffect(() => {
    const nextFromUrl = {
      search: searchParams.get('search') || '',
      category: searchParams.get('category') || 'all',
      mode: searchParams.get('mode') || 'all',
      institution: searchParams.get('institution') || 'all',
      city: searchParams.get('city') || '',
      feeType: searchParams.get('feeType') || 'all',
      sort: searchParams.get('sort') || 'date_asc',
      page: parseInt(searchParams.get('page') || '1', 10),
    };
    setFilters((prev) => {
      const changed = Object.keys(nextFromUrl).some((k) => prev[k] !== nextFromUrl[k]);
      return changed ? nextFromUrl : prev;
    });
  }, [searchParams]);

  // Fetch events whenever filters change
  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await eventService.getApprovedEvents(filters);
      setEvents(res.data || []);
      if (res.meta) {
        setMeta(res.meta);
      }
    } catch (err) {
      console.error('Error querying events:', err);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchEvents();

    // Sync URL with current filters
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.category && filters.category !== 'all') params.set('category', filters.category);
    if (filters.mode && filters.mode !== 'all') params.set('mode', filters.mode);
    if (filters.institution && filters.institution !== 'all') params.set('institution', filters.institution);
    if (filters.city) params.set('city', filters.city);
    if (filters.feeType && filters.feeType !== 'all') params.set('feeType', filters.feeType);
    if (filters.sort && filters.sort !== 'date_asc') params.set('sort', filters.sort);
    if (filters.page && filters.page > 1) params.set('page', filters.page.toString());
    if (params.toString() !== searchParams.toString()) {
      setSearchParams(params, { replace: true });
    }
  }, [fetchEvents, filters, searchParams, setSearchParams]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      category: 'all',
      mode: 'all',
      institution: 'all',
      city: '',
      feeType: 'all',
      sort: 'date_asc',
      page: 1,
    });
  };

  const handlePageChange = (newPage) => {
    setFilters((prev) => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: '90vh', padding: '3rem 0 5rem 0' }}>
      <div className="container">
        {/* Header Title */}
        <div style={{ marginBottom: '2.5rem' }}>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.8rem',
              color: 'var(--accent-cyan)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              marginBottom: '0.5rem',
            }}
          >
            ACADEMIC ATLAS INDEX
          </div>
          <h1>Discover Academic Opportunities</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginTop: '0.5rem' }}>
            Verified technical competitions, hackathons, symposiums, and research workshops across institutions.
          </p>
        </div>

        {/* Filter Controls Component */}
        <EventFilters
          filters={filters}
          categories={categories}
          institutions={institutions}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
        />

        {/* Results Counter Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1.5rem',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
          }}
        >
          <span>
            SHOWING <strong style={{ color: 'var(--text-primary)' }}>{events.length}</strong> OF{' '}
            <strong style={{ color: 'var(--accent-cyan)' }}>{meta.total || events.length}</strong> VERIFIED EVENTS
          </span>
          {meta.pages > 1 && (
            <span>
              PAGE {meta.page} OF {meta.pages}
            </span>
          )}
        </div>

        {/* Events Grid */}
        {loading ? (
          <LoadingSpinner text="Scanning academic database records..." />
        ) : events.length === 0 ? (
          <EmptyState
            title="No Matching Events Found"
            description="Try modifying your search keywords, clearing selected category filters, or selecting 'All Modes'."
            action={
              <button onClick={handleResetFilters} className="btn btn-outline btn-sm">
                Reset All Filters
              </button>
            }
          />
        ) : (
          <div className="grid-3">
            {events.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        )}

        {/* Pagination Bar */}
        {meta.pages > 1 && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '1rem',
              marginTop: '3.5rem',
            }}
          >
            <button
              onClick={() => handlePageChange(meta.page - 1)}
              disabled={meta.page <= 1}
              className="btn btn-outline btn-sm"
              style={{ gap: '4px' }}
            >
              <ChevronLeft size={16} />
              <span>Previous</span>
            </button>

            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
              }}
            >
              Page {meta.page} of {meta.pages}
            </span>

            <button
              onClick={() => handlePageChange(meta.page + 1)}
              disabled={meta.page >= meta.pages}
              className="btn btn-outline btn-sm"
              style={{ gap: '4px' }}
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DiscoverEventsPage;
