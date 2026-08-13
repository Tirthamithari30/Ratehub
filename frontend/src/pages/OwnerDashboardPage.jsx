import React, { useState, useEffect, useCallback } from 'react';
import { dashboardService } from '../services/dashboardService';
import { StatCard } from '../components/common/StatCard';
import { RatingStars } from '../components/common/RatingStars';
import { RatingDistribution } from '../components/common/RatingDistribution';
import { DataTable } from '../components/common/DataTable';
import { Skeleton } from '../components/common/Skeleton';
import { formatDate } from '../utils/formatters';
import { Store, Star, Users, MapPin, Mail, Calendar, MessageSquare, Award } from 'lucide-react';

export const OwnerDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalPages: 1, totalItems: 0 });

  // Raters search & sort state
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('DESC');

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getStoreOwnerDashboard({
        page: pagination.page,
        limit: pagination.limit,
        search,
        sortBy,
        sortOrder,
      });

      if (res.success && res.data) {
        setData(res.data);
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        }
      }
    } catch (err) {
      console.error('Failed to load store owner dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, search, sortBy, sortOrder]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const ratersColumns = [
    {
      key: 'userName',
      label: 'Customer Name',
      sortable: true,
      render: (val, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <div style={{
            width: '30px',
            height: '30px',
            borderRadius: '50%',
            backgroundColor: 'var(--primary-100)',
            color: 'var(--primary-700)',
            fontSize: '0.8rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            {val ? val.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{val}</div>
            {row.comment && (
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                "{row.comment}"
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'userEmail',
      label: 'Customer Email',
      sortable: true,
      render: (val) => <span style={{ color: 'var(--text-secondary)' }}>{val}</span>,
    },
    {
      key: 'rating',
      label: 'Rating Submitted',
      sortable: true,
      render: (val) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <RatingStars value={val} readOnly={true} size="sm" />
          <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)' }}>{val}/5</span>
        </div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date Submitted',
      sortable: true,
      render: (val) => <span style={{ color: 'var(--text-muted)' }}>{formatDate(val)}</span>,
    },
  ];

  if (loading && !data) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <Skeleton height="36px" width="300px" />
        <div className="grid-2">
          <Skeleton height="120px" />
          <Skeleton height="120px" />
        </div>
        <Skeleton height="300px" />
      </div>
    );
  }

  if (data && !data.hasStore) {
    return (
      <div className="card" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
        <Store size={48} color="var(--slate-400)" style={{ margin: '0 auto 1rem' }} />
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>No Store Assigned</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '480px', margin: '0.5rem auto 1.5rem' }}>
          {data.message || 'You currently do not have a store assigned to your account. Please contact the system administrator.'}
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Store Header Banner */}
      <div className="card" style={{ padding: '1.75rem 2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
          <Store size={15} />
          <span>STORE OWNER PORTAL</span>
        </div>

        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {data?.store?.name}
        </h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginTop: '0.5rem', flexWrap: 'wrap', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <MapPin size={16} color="var(--slate-400)" />
            <span>{data?.store?.address}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Mail size={16} color="var(--slate-400)" />
            <span>{data?.store?.email}</span>
          </div>
        </div>
      </div>

      {/* Top Stat Cards */}
      <div className="grid-2">
        <StatCard
          title="Average Store Rating"
          value={`${data?.store?.averageRating > 0 ? data?.store?.averageRating.toFixed(1) : '0.0'} ★`}
          icon={Star}
          subtext="Computed in real-time from verified ratings"
          color="amber"
        />

        <StatCard
          title="Total Ratings Received"
          value={data?.store?.totalRatings || 0}
          icon={Users}
          subtext="Unique customer ratings recorded"
          color="primary"
        />
      </div>

      {/* Rating Distribution Breakdown */}
      <div className="card" style={{ padding: '1.75rem' }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Award size={20} color="var(--primary)" />
          Rating Distribution Breakdown
        </h2>

        <div style={{ maxWidth: '640px' }}>
          <RatingDistribution
            distribution={data?.distribution || []}
            totalRatings={data?.store?.totalRatings || 0}
          />
        </div>
      </div>

      {/* Raters Table */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <div style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Users size={20} color="var(--primary)" />
            Customer Ratings & Reviews ({data?.pagination?.totalItems || data?.raters?.length || 0})
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Review all ratings submitted for your store by registered customers.
          </p>
        </div>

        <DataTable
          columns={ratersColumns}
          data={data?.raters || []}
          loading={loading}
          pagination={pagination}
          onPageChange={(page) => setPagination((p) => ({ ...p, page }))}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={(col, ord) => {
            setSortBy(col);
            setSortOrder(ord);
          }}
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPagination((p) => ({ ...p, page: 1 }));
          }}
          searchPlaceholder="Search raters by customer name or email..."
          emptyMessage="No customer ratings recorded yet."
          onClearFilters={() => {
            setSearch('');
            setSortBy('created_at');
            setSortOrder('DESC');
            setPagination((p) => ({ ...p, page: 1 }));
          }}
        />
      </div>
    </div>
  );
};
