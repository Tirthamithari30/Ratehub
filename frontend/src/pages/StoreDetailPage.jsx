import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { storeService } from '../services/storeService';
import { RatingStars } from '../components/common/RatingStars';
import { RatingDistribution } from '../components/common/RatingDistribution';
import { RateStoreModal } from '../components/modals/RateStoreModal';
import { Skeleton } from '../components/common/Skeleton';
import { formatDate } from '../utils/formatters';
import {
  Store,
  MapPin,
  Mail,
  Star,
  ArrowLeft,
  MessageSquare,
  User,
  Calendar,
  CheckCircle,
} from 'lucide-react';

export const StoreDetailPage = () => {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [store, setStore] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);

  const fetchStoreDetails = useCallback(async () => {
    try {
      setLoading(true);
      const storeRes = await storeService.getStoreById(id);
      if (storeRes.success && storeRes.data) {
        setStore(storeRes.data);
      }

      const reviewsRes = await storeService.getStoreRatings(id, { limit: 20 });
      if (reviewsRes.success && reviewsRes.data) {
        setReviews(reviewsRes.data.items || []);
      }
    } catch (err) {
      console.error('Failed to load store details:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchStoreDetails();
  }, [fetchStoreDetails]);

  const handleRateClick = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/stores/${id}` } } });
      return;
    }
    setIsRateModalOpen(true);
  };

  const handleRatingSuccess = () => {
    fetchStoreDetails();
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <Skeleton height="30px" width="200px" style={{ marginBottom: '1.5rem' }} />
        <Skeleton height="180px" width="100%" borderRadius="var(--radius-lg)" style={{ marginBottom: '2rem' }} />
        <div className="grid-2">
          <Skeleton height="260px" borderRadius="var(--radius-lg)" />
          <Skeleton height="260px" borderRadius="var(--radius-lg)" />
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem 1.5rem' }}>
        <h2>Store Not Found</h2>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', marginBottom: '1.5rem' }}>
          The store you are looking for does not exist or has been removed.
        </p>
        <Link to="/stores" className="btn btn-primary">
          Back to Store Directory
        </Link>
      </div>
    );
  }

  const hasUserRated = store.userRating !== null && store.userRating !== undefined;

  return (
    <div className="page-wrapper">
      {/* Back Button */}
      <Link to="/stores" className="btn btn-ghost btn-sm" style={{ marginBottom: '1.5rem', display: 'inline-flex' }}>
        <ArrowLeft size={16} />
        Back to All Stores
      </Link>

      {/* Store Header Banner */}
      <div className="card" style={{ padding: '2rem', marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div style={{ maxWidth: '720px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <span className="badge badge-rating" style={{ fontSize: '0.9rem', padding: '0.3rem 0.75rem' }}>
                ★ {store.averageRating > 0 ? store.averageRating.toFixed(1) : 'No ratings yet'}
              </span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                based on {store.totalRatings} {store.totalRatings === 1 ? 'review' : 'reviews'}
              </span>
            </div>

            <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
              {store.name}
            </h1>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={17} color="var(--slate-400)" style={{ flexShrink: 0 }} />
                <span>{store.address}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={17} color="var(--slate-400)" style={{ flexShrink: 0 }} />
                <span>{store.email}</span>
              </div>
            </div>
          </div>

          {/* Action Card */}
          <div style={{
            padding: '1.25rem 1.5rem',
            backgroundColor: 'var(--slate-50)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)',
            minWidth: '260px',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              {hasUserRated ? 'Your Submitted Rating:' : 'Have you visited this store?'}
            </div>

            {hasUserRated ? (
              <div style={{ marginBottom: '0.75rem' }}>
                <RatingStars value={store.userRating} readOnly={true} size="md" showScore={true} />
                {store.userComment && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: '0.35rem' }}>
                    "{store.userComment}"
                  </div>
                )}
              </div>
            ) : null}

            <button
              onClick={handleRateClick}
              className={`btn ${hasUserRated ? 'btn-outline' : 'btn-primary'}`}
              style={{ width: '100%' }}
            >
              <Star size={16} fill={hasUserRated ? 'currentColor' : '#FFFFFF'} />
              {hasUserRated ? 'Modify Your Rating' : 'Rate This Store'}
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Rating Breakdown & Community Reviews */}
      <div className="grid-2" style={{ alignItems: 'flex-start' }}>
        {/* Rating Breakdown Card */}
        <div className="card" style={{ padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Star size={20} color="var(--primary)" />
            Rating Breakdown & Distribution
          </h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', fontWeight: 800, fontFamily: 'var(--font-heading)', color: 'var(--text-primary)', lineHeight: 1 }}>
                {store.averageRating > 0 ? store.averageRating.toFixed(1) : '0.0'}
              </div>
              <div style={{ marginTop: '0.35rem' }}>
                <RatingStars value={store.averageRating} readOnly={true} size="sm" />
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                {store.totalRatings} Total Ratings
              </div>
            </div>

            <div style={{ flex: 1 }}>
              <RatingDistribution distribution={store.distribution} totalRatings={store.totalRatings} />
            </div>
          </div>

          <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Ratings are aggregated in real-time. Each customer can submit exactly one verified rating per store to protect ratings integrity.
          </div>
        </div>

        {/* Community Reviews List */}
        <div className="card" style={{ padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MessageSquare size={20} color="var(--primary)" />
            Customer Reviews ({reviews.length})
          </h2>

          {reviews.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
              <Star size={32} color="var(--slate-300)" style={{ margin: '0 auto 0.75rem' }} />
              <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>No ratings yet</div>
              <div style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Be the first customer to rate this store!</div>
              <button onClick={handleRateClick} className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }}>
                Submit First Rating
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '500px', overflowY: 'auto' }}>
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  style={{
                    padding: '1rem',
                    backgroundColor: 'var(--slate-50)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--primary-100)',
                        color: 'var(--primary-700)',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                        {rev.user?.name ? rev.user.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {rev.user?.name}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <RatingStars value={rev.rating} readOnly={true} size="sm" />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {formatDate(rev.createdAt)}
                      </span>
                    </div>
                  </div>

                  {rev.comment ? (
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginTop: '0.35rem' }}>
                      {rev.comment}
                    </p>
                  ) : (
                    <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)', fontStyle: 'italic' }}>
                      Rated {rev.rating} out of 5 stars (no written comment)
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Rate Store Modal */}
      <RateStoreModal
        isOpen={isRateModalOpen}
        onClose={() => setIsRateModalOpen(false)}
        store={store}
        onSuccess={handleRatingSuccess}
      />
    </div>
  );
};
