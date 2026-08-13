import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { userService } from '../services/userService';
import { DataTable } from '../components/common/DataTable';
import { AddUserModal } from '../components/modals/AddUserModal';
import { UserDetailsModal } from '../components/modals/UserDetailsModal';
import { getRoleBadgeClass, formatRoleName } from '../utils/formatters';
import { Users, UserPlus, Eye, Filter } from 'lucide-react';

export const AdminUsersPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalPages: 1, totalItems: 0 });

  // Filters & Sorting
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('DESC');

  // Modals state
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setIsAddUserOpen(true);
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await userService.getAllUsers({
        search,
        role: roleFilter,
        sortBy,
        sortOrder,
        page: pagination.page,
        limit: pagination.limit,
      });

      if (res.success && res.data) {
        setUsers(res.data.items || []);
        setPagination(res.data.pagination || { page: 1, limit: 10, totalPages: 1, totalItems: 0 });
      }
    } catch (err) {
      console.error('Failed to load admin users:', err);
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, sortBy, sortOrder, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleViewDetails = (userId) => {
    setSelectedUserId(userId);
    setIsDetailsOpen(true);
  };

  const columns = [
    {
      key: 'name',
      label: 'Full Name',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{val}</div>
          {row.store && (
            <div style={{ fontSize: '0.75rem', color: 'var(--primary-600)', fontWeight: 500 }}>
              Store: {row.store.name}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'email',
      label: 'Email Address',
      sortable: true,
      render: (val) => <span style={{ color: 'var(--text-secondary)' }}>{val}</span>,
    },
    {
      key: 'address',
      label: 'Address',
      sortable: true,
      render: (val) => (
        <span style={{ color: 'var(--text-secondary)', maxWidth: '280px', display: 'inline-block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {val}
        </span>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (val) => (
        <span className={`badge ${getRoleBadgeClass(val)}`}>
          {formatRoleName(val)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      align: 'right',
      render: (_, row) => (
        <button
          onClick={() => handleViewDetails(row.id)}
          className="btn btn-secondary btn-sm"
          title="View Complete User Details"
        >
          <Eye size={15} />
          Details
        </button>
      ),
    },
  ];

  const roleFilterComponent = (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <label style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--slate-600)', whiteSpace: 'nowrap' }}>
        Filter by Role:
      </label>
      <select
        className="form-control"
        value={roleFilter}
        onChange={(e) => {
          setRoleFilter(e.target.value);
          setPagination((p) => ({ ...p, page: 1 }));
        }}
        style={{ minWidth: '150px' }}
      >
        <option value="">All Roles</option>
        <option value="admin">Administrator</option>
        <option value="owner">Store Owner</option>
        <option value="user">Normal User</option>
      </select>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 800 }}>User Management</h1>
          <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Search, filter by role, inspect profiles, and create users.
          </p>
        </div>

        <button onClick={() => setIsAddUserOpen(true)} className="btn btn-primary">
          <UserPlus size={18} />
          Add User
        </button>
      </div>

      {/* Users Table Card */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <DataTable
          columns={columns}
          data={users}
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
          filterComponent={roleFilterComponent}
          emptyMessage="No users found matching your search or role filter."
          onClearFilters={() => {
            setSearch('');
            setRoleFilter('');
            setSortBy('created_at');
            setSortOrder('DESC');
            setPagination((p) => ({ ...p, page: 1 }));
          }}
        />
      </div>

      {/* Add User Modal */}
      <AddUserModal
        isOpen={isAddUserOpen}
        onClose={() => setIsAddUserOpen(false)}
        onSuccess={fetchUsers}
      />

      {/* User Details Modal */}
      <UserDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => {
          setIsDetailsOpen(false);
          setSelectedUserId(null);
        }}
        userId={selectedUserId}
      />
    </div>
  );
};
