import React from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion, ArrowLeft, Home } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div className="page-wrapper" style={{ textAlign: 'center', padding: '6rem 1.5rem' }}>
      <div style={{
        width: '64px',
        height: '64px',
        borderRadius: '50%',
        backgroundColor: 'var(--slate-100)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--slate-500)',
        marginBottom: '1.25rem',
      }}>
        <FileQuestion size={36} />
      </div>
      <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>404 — Page Not Found</h1>
      <p style={{ color: 'var(--text-secondary)', maxWidth: '450px', margin: '0 auto 2rem', fontSize: '1.05rem' }}>
        The page you are looking for might have been moved, removed, or is temporarily unavailable.
      </p>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
        <Link to="/" className="btn btn-primary">
          <Home size={18} />
          Go to Home
        </Link>
        <Link to="/stores" className="btn btn-secondary">
          Explore Stores
        </Link>
      </div>
    </div>
  );
};
