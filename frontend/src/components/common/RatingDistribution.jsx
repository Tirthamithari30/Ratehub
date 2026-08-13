import React from 'react';
import { Star } from 'lucide-react';

export const RatingDistribution = ({ distribution = [], totalRatings = 0 }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', width: '100%' }}>
      {distribution.map((item) => (
        <div key={item.stars} className="dist-row">
          <div className="dist-label">
            <span>{item.stars}</span>
            <Star size={14} color="var(--star-color)" fill="var(--star-color)" />
          </div>

          <div className="dist-bar-track">
            <div
              className="dist-bar-fill"
              style={{
                width: `${item.percentage}%`,
                backgroundColor:
                  item.stars >= 4
                    ? 'var(--emerald-500)'
                    : item.stars === 3
                    ? 'var(--amber-400)'
                    : 'var(--rose-500)',
              }}
            />
          </div>

          <div className="dist-count">
            {item.count} <span style={{ color: 'var(--slate-400)', fontSize: '0.75rem' }}>({item.percentage}%)</span>
          </div>
        </div>
      ))}
    </div>
  );
};
