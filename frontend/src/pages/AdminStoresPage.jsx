import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { storeService } from '../services/storeService';
import { DataTable } from '../components/common/DataTable';
import { RatingStars } from '../components/common/RatingStars';
import { AddStoreModal } from '../components/modals/AddStoreModal';
import { useToast } from '../hooks/useToast';
import { Store, PlusCircle, Trash2, Eye, ExternalLink } from 'lucide-react';

export const AdminStoresPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();

  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalPages: 1, totalItems: 0 });

  // Sorting & Searching state
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('DESC');

  // Modal state
  const [isAddStoreOpen, setIsAddStoreOpen] = useState(false);

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setIsAddStoreOpen(true);
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  const fetchStores = useCallback(async () => {
    try {
      setLoading(true);
      const res = await storeService.getAllStores({
        search,
        sortBy,
        sortOrder,
        page: pagination.page,
        limit: pagination.limit,
      });

      if (res.success && res.data) {
        setStores(res.data.items || []);
        setPagination(res.data.pagination || { page: 1, limit: 10, totalPages: 1, totalItems: 0 });
      }
    } catch (err) {
      console.error('Failed to load admin stores:', err);
    } finally {
      setLoading(false);
    }
  }, [search, sortBy, sortOrder, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete store "${name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await storeService.deleteStore(id);
      success(`Store "${name}" deleted successfully.`);
      fetchStores();
    } catch (err) {
      toastError(err.message || 'Failed to delete store.');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Store Name',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{val}</div>
          {row.ownerName && (
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Owner: {row.ownerName}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
      render: (val) => <span style={{ color: 'var(--text-secondary)' }}>{val}</span>,
    },
    {
      key: 'address',
      label: 'Address',
      sortable: true,
      render: (val) => (
        <span style={{ color: 'var(--text-secondary)', maxWidth: '300px', display: 'inline-block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {val}
        </span>
      ),
    },
    {
      key: 'rating',
      label: 'Overall Rating',
      sortable: true,
      render: (_, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span className="badge badge-rating">★ {row.averageRating > 0 ? row.averageRating.toFixed(1) : '0.0'}</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({row.totalRatings})</span>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      align: 'right',
      render: (_, row) => (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.5rem' }}>
          <button
            onClick={() => navigate(`/stores/${row.id}`)}
            className="btn btn-ghost btn-sm"
            title="View Store Details"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={() => handleDelete(row.id, row.name)}
            className="btn btn-ghost btn-sm"
            style={{ color: 'var(--rose-600)' }}
            title="Delete Store"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 800 }}>Store Management</h1>
          <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            View, search, filter, and manage registered stores.
          </p>
        </div>

        <button onClick={() => setIsAddStoreOpen(true)} className="btn btn-primary">
          <PlusCircle size={18} />
          Add Store
        </button>
      </div>

      {/* Stores Table Card */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <DataTable
          columns={columns}
          data={stores}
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
          searchPlaceholder="Search by name, email, or address..."
          emptyMessage="No stores found matching your criteria."
          onClearFilters={() => {
            setSearch('');
            setSortBy('created_at');
            setSortOrder('DESC');
            setPagination((p) => ({ ...p, page: 1 }));
          }}
        />
      </div>

      {/* Add Store Modal */}
      <AddStoreModal
        isOpen={isAddStoreOpen}
        onClose={() => setIsAddStoreOpen(false)}
        onSuccess={fetchStores}
      />
    </div>
  );
};
