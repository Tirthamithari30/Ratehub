import React, { useState } from 'react';
import { Star } from 'lucide-react';

const RATING_LABELS = {
  1: '1/5 - Poor',
  2: '2/5 - Fair',
  3: '3/5 - Good',
  4: '4/5 - Very Good',
  5: '5/5 - Excellent',
};

export const RatingStars = ({
  value = 0,
  onChange = null,
  readOnly = false,
  size = 'md', // 'sm', 'md', 'lg'
  showScore = false,
  showLabel = false,
  ratingsCount = null,
}) => {
  const [hoverValue, setHoverValue] = useState(0);

  const starSizes = {
    sm: 15,
    md: 20,
    lg: 30,
  };

  const currentSize = starSizes[size] || 20;
  const activeValue = hoverValue > 0 ? hoverValue : value;

  const handleMouseEnter = (rating) => {
    if (!readOnly && onChange) {
      setHoverValue(rating);
    }
  };

  const handleMouseLeave = () => {
    if (!readOnly && onChange) {
      setHoverValue(0);
    }
  };

  const handleClick = (rating) => {
    if (!readOnly && onChange) {
      onChange(rating);
    }
  };

  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', gap: '0.25rem' }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
        <div
          className="rating-stars-wrapper"
          onMouseLeave={handleMouseLeave}
          style={{ cursor: readOnly ? 'default' : 'pointer' }}
          role={readOnly ? 'img' : 'radiogroup'}
          aria-label={`Rating: ${value} out of 5 stars`}
        >
          {[1, 2, 3, 4, 5].map((starIndex) => {
            const isFilled = starIndex <= Math.round(activeValue);

            return (
              <span
                key={starIndex}
                onMouseEnter={() => handleMouseEnter(starIndex)}
                onClick={() => handleClick(starIndex)}
                className={readOnly ? '' : 'star-interactive'}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '2px',
                }}
              >
                <Star
                  size={currentSize}
                  color={isFilled ? 'var(--star-color)' : 'var(--star-empty)'}
                  fill={isFilled ? 'var(--star-color)' : 'transparent'}
                  strokeWidth={2}
                />
              </span>
            );
          })}
        </div>

        {showScore && (
          <span style={{
            fontSize: size === 'sm' ? '0.8rem' : size === 'lg' ? '1.1rem' : '0.925rem',
            fontWeight: 700,
            color: 'var(--text-primary)',
            marginLeft: '0.35rem',
          }}>
            {parseFloat(value) > 0 ? parseFloat(value).toFixed(1) : '0.0'}
            <span style={{ color: 'var(--star-color)', marginLeft: '2px' }}>★</span>
          </span>
        )}

        {ratingsCount !== null && (
          <span style={{
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
            fontWeight: 500,
            marginLeft: '0.25rem',
          }}>
            ({ratingsCount} {ratingsCount === 1 ? 'rating' : 'ratings'})
          </span>
        )}
      </div>

      {!readOnly && (showLabel || activeValue > 0) && (
        <div style={{
          fontSize: '0.85rem',
          fontWeight: 600,
          color: activeValue > 0 ? 'var(--primary)' : 'var(--text-muted)',
          minHeight: '1.25rem',
        }}>
          {activeValue > 0 ? `Your rating: ${RATING_LABELS[activeValue] || `${activeValue}/5`}` : 'Click to rate'}
        </div>
      )}
    </div>
  );
};
