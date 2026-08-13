import React, { useEffect, useState } from 'react';
import { Modal } from '../common/Modal';
import { userService } from '../../services/userService';
import { Skeleton } from '../common/Skeleton';
import { getRoleBadgeClass, formatRoleName, formatDate } from '../../utils/formatters';
import { User, Mail, MapPin, Calendar, Store, Star, Award } from 'lucide-react';

export const UserDetailsModal = ({ isOpen, onClose, userId }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && userId) {
      fetchDetails();
    } else {
      setUser(null);
      setError('');
    }
  }, [isOpen, userId]);

  const fetchDetails = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await userService.getUserById(userId);
      if (res.success) {
        setUser(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load user details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="User Details"
      size="md"
      footer={
        <button onClick={onClose} className="btn btn-secondary">
          Close
        </button>
      }
    >
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Skeleton height="30px" width="60%" />
          <Skeleton height="20px" width="80%" />
          <Skeleton height="60px" width="100%" />
        </div>
      ) : error ? (
        <div style={{ color: 'var(--rose-600)', padding: '1rem', textAlign: 'center' }}>
          {error}
        </div>
      ) : user ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Header Card */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '1rem',
            backgroundColor: 'var(--slate-50)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)',
          }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: 'var(--primary-100)',
              color: 'var(--primary-700)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '1.2rem',
              flexShrink: 0,
            }}>
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {user.name}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.2rem' }}>
                <span className={`badge ${getRoleBadgeClass(user.role)}`}>
                  {formatRoleName(user.role)}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  ID: #{user.id}
                </span>
              </div>
            </div>
          </div>

          {/* User Information Grid */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem', fontSize: '0.9rem' }}>
              <Mail size={18} color="var(--slate-400)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Email Address</div>
                <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{user.email}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem', fontSize: '0.9rem' }}>
              <MapPin size={18} color="var(--slate-400)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Address</div>
                <div style={{ fontWeight: 500, color: 'var(--text-primary)', lineHeight: 1.4 }}>{user.address}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem', fontSize: '0.9rem' }}>
              <Calendar size={18} color="var(--slate-400)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Registered Date</div>
                <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{formatDate(user.created_at)}</div>
              </div>
            </div>
          </div>

          {/* If Store Owner, show assigned store metrics */}
          {user.role === 'owner' && (
            <div style={{
              marginTop: '0.5rem',
              padding: '1rem',
              backgroundColor: 'var(--primary-50)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--primary-100)',
            }}>
              <div style={{
                fontSize: '0.85rem',
                fontWeight: 700,
                color: 'var(--primary-900)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                marginBottom: '0.75rem',
              }}>
                <Store size={16} color="var(--primary-600)" />
                Assigned Store Details
              </div>

              {user.store ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {user.store.name}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {user.store.address}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid var(--primary-200)' }}>
                    <div>
                      <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--primary-800)' }}>AVERAGE RATING</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--amber-600)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                        {user.store.average_rating || '0.0'} <Star size={16} fill="var(--amber-500)" color="var(--amber-500)" />
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--primary-800)' }}>TOTAL RATINGS</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary-900)' }}>
                        {user.store.total_ratings || 0}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  No store is currently assigned to this store owner.
                </div>
              )}
            </div>
          )}
        </div>
      ) : null}
    </Modal>
  );
};
