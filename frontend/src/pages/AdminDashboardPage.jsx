import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../services/dashboardService';
import { StatCard } from '../components/common/StatCard';
import { RatingStars } from '../components/common/RatingStars';
import { Skeleton } from '../components/common/Skeleton';
import { AddStoreModal } from '../components/modals/AddStoreModal';
import { AddUserModal } from '../components/modals/AddUserModal';
import { formatDate } from '../utils/formatters';
import {
  Users,
  Store,
  Star,
  Award,
  PlusCircle,
  UserPlus,
  Shield,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

export const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAddStoreOpen, setIsAddStoreOpen] = useState(false);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getAdminDashboard();
      if (res.success && res.data) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 800 }}>System Administration</h1>
          <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            System-wide statistics, user roles, store directory, and live rating analytics.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button onClick={() => setIsAddStoreOpen(true)} className="btn btn-secondary btn-sm">
            <PlusCircle size={16} color="var(--primary)" />
            Add Store
          </button>
          <button onClick={() => setIsAddUserOpen(true)} className="btn btn-primary btn-sm">
            <UserPlus size={16} />
            Add User
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="card" style={{ padding: '1.5rem' }}>
              <Skeleton height="16px" width="40%" style={{ marginBottom: '0.5rem' }} />
              <Skeleton height="36px" width="60%" />
            </div>
          ))
        ) : (
          <>
            <StatCard
              title="Total Users"
              value={data?.overview?.totalUsers || 0}
              icon={Users}
              subtext={`${data?.overview?.roleStats?.user || 0} Users • ${data?.overview?.roleStats?.owner || 0} Owners`}
              color="primary"
            />
            <StatCard
              title="Registered Stores"
              value={data?.overview?.totalStores || 0}
              icon={Store}
              subtext="Active listings in directory"
              color="emerald"
            />
            <StatCard
              title="Total Ratings"
              value={data?.overview?.totalRatings || 0}
              icon={Star}
              subtext="Submitted customer reviews"
              color="amber"
            />
            <StatCard
              title="System Avg Rating"
              value={`${data?.overview?.systemAverageRating || 0} ★`}
              icon={Award}
              subtext="Across all registered stores"
              color="primary"
            />
          </>
        )}
      </div>

      {/* Grid: Top Stores & Recent Ratings Feed */}
      <div className="grid-2">
        {/* Top Stores */}
        <div className="card">
          <div className="card-header">
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={18} color="var(--primary)" />
              Top Rated Stores
            </h2>
            <Link to="/admin/stores" className="btn btn-ghost btn-sm">
              Manage All Stores
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="card-body" style={{ padding: 0 }}>
            {loading ? (
              <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <Skeleton height="40px" />
                <Skeleton height="40px" />
                <Skeleton height="40px" />
              </div>
            ) : data?.topStores?.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No stores registered yet.
              </div>
            ) : (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Store Name</th>
                    <th>Average Rating</th>
                    <th>Total Reviews</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.topStores?.map((store) => (
                    <tr key={store.id}>
                      <td style={{ fontWeight: 600 }}>{store.name}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <span className="badge badge-rating">★ {store.averageRating.toFixed(1)}</span>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>{store.totalRatings} ratings</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Recent Ratings Activity Feed */}
        <div className="card">
          <div className="card-header">
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Star size={18} color="var(--amber-500)" />
              Recent Ratings Activity
            </h2>
          </div>

          <div className="card-body" style={{ padding: '1rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            {loading ? (
              Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} height="50px" borderRadius="var(--radius-md)" />
              ))
            ) : data?.recentRatings?.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No ratings submitted yet.
              </div>
            ) : (
              data?.recentRatings?.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: '0.75rem 1rem',
                    backgroundColor: 'var(--slate-50)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.25rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {item.userName} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>rated</span> {item.storeName}
                    </span>
                    <RatingStars value={item.rating} readOnly={true} size="sm" />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>{item.comment ? `"${item.comment}"` : 'No written review'}</span>
                    <span>{formatDate(item.createdAt)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add Store & Add User Modals */}
      <AddStoreModal
        isOpen={isAddStoreOpen}
        onClose={() => setIsAddStoreOpen(false)}
        onSuccess={fetchDashboard}
      />

      <AddUserModal
        isOpen={isAddUserOpen}
        onClose={() => setIsAddUserOpen(false)}
        onSuccess={fetchDashboard}
      />
    </div>
  );
};
