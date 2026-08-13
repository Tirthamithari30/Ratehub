import React from 'react';

export const Skeleton = ({ width = '100%', height = '1rem', borderRadius = 'var(--radius-sm)', style = {} }) => {
  return (
    <div
      className="skeleton"
      style={{
        width,
        height,
        borderRadius,
        ...style,
      }}
    />
  );
};
