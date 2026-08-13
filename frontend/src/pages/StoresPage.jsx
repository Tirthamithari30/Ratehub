import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { storeService } from '../services/storeService';
import { RatingStars } from '../components/common/RatingStars';
import { RateStoreModal } from '../components/modals/RateStoreModal';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import {
  Search,
  MapPin,
  Star,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Store as StoreIcon,
  CheckCircle,
  ArrowUpDown,
  X,
} from 'lucide-react';

export const StoresPage = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 9, totalPages: 1, totalItems: 0 });

  // Filters & Sorting state
  const [search, setSearch] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState('rating');
  const [sortOrder, setSortOrder] = useState('DESC');

  // Rating Modal state
  const [selectedStore, setSelectedStore] = useState(null);
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);

  const fetchStores = useCallback(async () => {
    try {
      setLoading(true);
      const res = await storeService.getAllStores({
        search,
        minRating: minRating > 0 ? minRating : undefined,
        sortBy,
        sortOrder,
        page: pagination.page,
        limit: pagination.limit,
      });

      if (res.success && res.data) {
        setStores(res.data.items || []);
        setPagination(res.data.pagination || { page: 1, limit: 9, totalPages: 1, totalItems: 0 });
      }
    } catch (err) {
      console.error('Failed to load stores:', err);
    } finally {
      setLoading(false);
    }
  }, [search, minRating, sortBy, sortOrder, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleRateClick = (store, e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/stores' } } });
      return;
    }
    setSelectedStore(store);
    setIsRateModalOpen(true);
  };

  const handleRatingSuccess = () => {
    fetchStores();
  };

  const clearFilters = () => {
    setSearch('');
    setMinRating(0);
    setSortBy('rating');
    setSortOrder('DESC');
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  return (
    <div className="page-wrapper">
      {/* Header Banner */}
      <div style={{ marginBottom: '2.5rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          fontSize: '0.8rem',
          fontWeight: 700,
          color: 'var(--primary)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: '0.35rem',
        }}>
          <StoreIcon size={16} />
          <span>COMMUNITY STORE DIRECTORY</span>
        </div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800 }}>Explore & Rate Stores</h1>
        <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginTop: '0.35rem', maxWidth: '640px' }}>
          Browse verified local businesses, read community ratings, and submit your own feedback.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="card" style={{ padding: '1.25rem 1.5rem', marginBottom: '2rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
          alignItems: 'center',
        }}>
          {/* Search Box */}
          <div className="input-with-icon has-left-icon">
            <span className="input-icon-left">
              <Search size={18} />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search by store name or address..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPagination((p) => ({ ...p, page: 1 }));
              }}
              style={{ paddingRight: search ? '2.4rem' : '0.875rem' }}
            />
            {search && (
              <button
                type="button"
                className="input-icon-right"
                onClick={() => setSearch('')}
                style={{ border: 'none', background: 'none' }}
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Rating Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--slate-600)', whiteSpace: 'nowrap' }}>
              Minimum Rating:
            </label>
            <select
              className="form-control"
              value={minRating}
              onChange={(e) => {
                setMinRating(Number(e.target.value));
                setPagination((p) => ({ ...p, page: 1 }));
              }}
            >
              <option value={0}>All Ratings</option>
              <option value={4.5}>4.5★ and higher</option>
              <option value={4.0}>4.0★ and higher</option>
              <option value={3.0}>3.0★ and higher</option>
            </select>
          </div>

          {/* Sorting */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--slate-600)', whiteSpace: 'nowrap' }}>
              Sort By:
            </label>
            <select
              className="form-control"
              value={`${sortBy}_${sortOrder}`}
              onChange={(e) => {
                const [col, ord] = e.target.value.split('_');
                setSortBy(col);
                setSortOrder(ord);
              }}
            >
              <option value="rating_DESC">Highest Rated First</option>
              <option value="rating_ASC">Lowest Rated First</option>
              <option value="name_ASC">Name (A to Z)</option>
              <option value="name_DESC">Name (Z to A)</option>
              <option value="created_at_DESC">Recently Added</option>
            </select>
          </div>
        </div>
      </div>

      {/* Store Cards Grid */}
      {loading ? (
        <div className="grid-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <Skeleton height="24px" width="70%" />
              <Skeleton height="16px" width="90%" />
              <Skeleton height="20px" width="40%" />
              <Skeleton height="36px" width="100%" borderRadius="var(--radius-md)" style={{ marginTop: 'auto' }} />
            </div>
          ))}
        </div>
      ) : stores.length === 0 ? (
        <EmptyState
          icon={StoreIcon}
          title="No stores found"
          description="Try adjusting your search query, selecting different rating filters, or clearing your search."
          action={
            <button onClick={clearFilters} className="btn btn-secondary btn-sm">
              Clear All Filters
            </button>
          }
        />
      ) : (
        <div className="grid-3">
          {stores.map((store) => {
            const hasUserRated = store.userRating !== null && store.userRating !== undefined;

            return (
              <div
                key={store.id}
                className="card card-hover"
                style={{
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '1.25rem',
                  cursor: 'pointer',
                  position: 'relative',
                }}
                onClick={() => navigate(`/stores/${store.id}`)}
              >
                <div>
                  {/* Top Rating Pill */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span className="badge badge-rating" style={{ fontSize: '0.85rem' }}>
                        ★ {store.averageRating > 0 ? store.averageRating.toFixed(1) : 'New'}
                      </span>
                      <span style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                        ({store.totalRatings} {store.totalRatings === 1 ? 'rating' : 'ratings'})
                      </span>
                    </div>

                    {hasUserRated && (
                      <span className="badge" style={{ backgroundColor: 'var(--emerald-50)', color: 'var(--emerald-600)', border: '1px solid var(--emerald-100)', fontSize: '0.75rem' }}>
                        <CheckCircle size={12} />
                        You Rated: {store.userRating}★
                      </span>
                    )}
                  </div>

                  {/* Store Name */}
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem', lineHeight: 1.3 }}>
                    {store.name}
                  </h3>

                  {/* Address */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    <MapPin size={16} color="var(--slate-400)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>{store.address}</span>
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div style={{
                  paddingTop: '1rem',
                  borderTop: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}>
                  <button
                    onClick={(e) => handleRateClick(store, e)}
                    className={`btn btn-sm ${hasUserRated ? 'btn-outline' : 'btn-primary'}`}
                    style={{ flex: 1 }}
                  >
                    <Star size={15} fill={hasUserRated ? 'currentColor' : '#FFFFFF'} />
                    {hasUserRated ? 'Edit Rating' : 'Rate Store'}
                  </button>

                  <Link
                    to={`/stores/${store.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="btn btn-secondary btn-sm"
                  >
                    Details
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'center' }}>
          <div className="pagination-controls">
            <button
              className="page-btn"
              disabled={pagination.page <= 1 || loading}
              onClick={() => setPagination((p) => ({ ...p, page: p.page - 1 }))}
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                className={`page-btn ${num === pagination.page ? 'active' : ''}`}
                onClick={() => setPagination((p) => ({ ...p, page: num }))}
                disabled={loading}
              >
                {num}
              </button>
            ))}

            <button
              className="page-btn"
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => setPagination((p) => ({ ...p, page: p.page + 1 }))}
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Rate Store Modal */}
      <RateStoreModal
        isOpen={isRateModalOpen}
        onClose={() => {
          setIsRateModalOpen(false);
          setSelectedStore(null);
        }}
        store={selectedStore}
        onSuccess={handleRatingSuccess}
      />
    </div>
  );
};
