import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { RatingStars } from '../common/RatingStars';
import { useToast } from '../../hooks/useToast';
import { storeService } from '../../services/storeService';
import { Star, MessageSquare } from 'lucide-react';

export const RateStoreModal = ({ isOpen, onClose, store, onSuccess }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { success, error: toastError } = useToast();

  useEffect(() => {
    if (store) {
      setRating(store.userRating || 0);
      setComment(store.userComment || '');
      setError('');
    }
  }, [store, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating || rating < 1 || rating > 5) {
      setError('Please select a star rating between 1 and 5.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      const res = await storeService.submitRating(store.id, {
        rating,
        comment: comment.trim() || null,
      });

      success(res.message || 'Rating submitted successfully!');
      if (onSuccess) onSuccess(res.data);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to submit rating. Please try again.');
      toastError(err.message || 'Failed to submit rating.');
    } finally {
      setSubmitting(false);
    }
  };

  const isExistingRating = store?.userRating !== null && store?.userRating !== undefined;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isExistingRating ? `Modify Rating for ${store?.name}` : `Rate ${store?.name}`}
      footer={
        <>
          <button type="button" onClick={onClose} className="btn btn-secondary" disabled={submitting}>
            Cancel
          </button>
          <button
            type="submit"
            form="rate-store-form"
            className="btn btn-primary"
            disabled={submitting || rating === 0}
          >
            {submitting ? 'Submitting...' : isExistingRating ? 'Update Rating' : 'Submit Rating'}
          </button>
        </>
      }
    >
      <form id="rate-store-form" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ textAlign: 'center', padding: '1rem 0' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
            {isExistingRating ? 'Select new stars to update your previous rating:' : 'How was your experience with this store?'}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <RatingStars
              value={rating}
              onChange={(val) => {
                setRating(val);
                setError('');
              }}
              size="lg"
              showLabel={true}
            />
          </div>

          {error && (
            <div style={{ marginTop: '0.75rem', color: 'var(--rose-600)', fontSize: '0.85rem', fontWeight: 500 }}>
              {error}
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="rating-comment" className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <MessageSquare size={16} />
            Optional Review Comment
          </label>
          <textarea
            id="rating-comment"
            className="form-control"
            placeholder="Share details of your experience to help others..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            maxLength={500}
            style={{ resize: 'vertical' }}
          />
          <div className="form-helper" style={{ textAlign: 'right' }}>
            {comment.length} / 500 characters
          </div>
        </div>
      </form>
    </Modal>
  );
};
