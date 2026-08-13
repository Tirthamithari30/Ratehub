import React from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown, Search, X, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import { Skeleton } from './Skeleton';

export const DataTable = ({
  columns = [],
  data = [],
  loading = false,
  pagination = null,
  onPageChange = null,
  sortBy = '',
  sortOrder = 'DESC',
  onSort = null,
  searchValue = '',
  onSearchChange = null,
  searchPlaceholder = 'Search records...',
  filterComponent = null,
  emptyMessage = 'No records found matching your criteria.',
  onClearFilters = null,
}) => {
  const handleSortClick = (columnKey) => {
    if (!onSort) return;
    if (sortBy === columnKey) {
      // Toggle direction
      onSort(columnKey, sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      // New column, default to ASC or DESC
      onSort(columnKey, 'ASC');
    }
  };

  const totalPages = pagination?.totalPages || 1;
  const currentPage = pagination?.page || 1;
  const totalItems = pagination?.totalItems || data.length;
  const limit = pagination?.limit || 10;
  const fromItem = totalItems === 0 ? 0 : (currentPage - 1) * limit + 1;
  const toItem = Math.min(currentPage * limit, totalItems);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
      {/* Table Toolbar: Search & Filters */}
      {(onSearchChange || filterComponent) && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}>
          {onSearchChange && (
            <div className="input-with-icon has-left-icon" style={{ maxWidth: '360px', width: '100%' }}>
              <span className="input-icon-left">
                <Search size={18} />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder={searchPlaceholder}
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                style={{ paddingRight: searchValue ? '2.4rem' : '0.875rem' }}
              />
              {searchValue && (
                <button
                  type="button"
                  className="input-icon-right"
                  onClick={() => onSearchChange('')}
                  title="Clear search"
                  style={{ border: 'none', background: 'none' }}
                >
                  <X size={16} />
                </button>
              )}
            </div>
          )}

          {filterComponent && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginLeft: 'auto' }}>
              {filterComponent}
            </div>
          )}
        </div>
      )}

      {/* Table Content */}
      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              {columns.map((col) => {
                const isCurrentSort = sortBy === col.key;
                return (
                  <th
                    key={col.key}
                    className={col.sortable ? 'sortable' : ''}
                    onClick={() => col.sortable && handleSortClick(col.key)}
                    style={{ width: col.width || 'auto', textAlign: col.align || 'left' }}
                  >
                    <div className="th-content" style={{ justifyContent: col.align === 'center' ? 'center' : col.align === 'right' ? 'flex-end' : 'flex-start' }}>
                      <span>{col.label}</span>
                      {col.sortable && (
                        <span style={{ display: 'inline-flex', color: isCurrentSort ? 'var(--primary)' : 'var(--slate-400)' }}>
                          {isCurrentSort ? (
                            sortOrder === 'ASC' ? (
                              <ChevronUp size={16} strokeWidth={2.5} />
                            ) : (
                              <ChevronDown size={16} strokeWidth={2.5} />
                            )
                          ) : (
                            <ChevronsUpDown size={14} />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              // Loading skeletons
              Array.from({ length: limit > 5 ? 5 : limit }).map((_, rIdx) => (
                <tr key={rIdx}>
                  {columns.map((col, cIdx) => (
                    <td key={cIdx}>
                      <Skeleton height="20px" width={cIdx === 0 ? '70%' : '50%'} />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              // Empty state
              <tr>
                <td colSpan={columns.length} style={{ padding: 0 }}>
                  <div className="empty-state">
                    <div className="empty-icon-wrap">
                      <Inbox size={32} />
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                      {emptyMessage}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '360px', marginBottom: '1rem' }}>
                      Try adjusting your search query, clearing filters, or checking back later.
                    </div>
                    {onClearFilters && (
                      <button onClick={onClearFilters} className="btn btn-secondary btn-sm">
                        Clear All Filters
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              // Data rows
              data.map((row, rIdx) => (
                <tr key={row.id || rIdx}>
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      style={{ textAlign: col.align || 'left' }}
                    >
                      {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {pagination && totalPages > 1 && (
        <div className="pagination-container" style={{ borderRadius: 'var(--radius-md)' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Showing <strong style={{ color: 'var(--text-primary)' }}>{fromItem}</strong> to{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{toItem}</strong> of{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{totalItems}</strong> entries
          </div>

          <div className="pagination-controls">
            <button
              className="page-btn"
              disabled={currentPage <= 1 || loading}
              onClick={() => onPageChange && onPageChange(currentPage - 1)}
              aria-label="Previous Page"
            >
              <ChevronLeft size={16} />
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
              .map((pageNum, i, arr) => {
                const prev = arr[i - 1];
                const showEllipsis = prev && pageNum - prev > 1;

                return (
                  <React.Fragment key={pageNum}>
                    {showEllipsis && <span style={{ padding: '0 0.35rem', color: 'var(--slate-400)' }}>...</span>}
                    <button
                      className={`page-btn ${pageNum === currentPage ? 'active' : ''}`}
                      onClick={() => onPageChange && onPageChange(pageNum)}
                      disabled={loading}
                    >
                      {pageNum}
                    </button>
                  </React.Fragment>
                );
              })}

            <button
              className="page-btn"
              disabled={currentPage >= totalPages || loading}
              onClick={() => onPageChange && onPageChange(currentPage + 1)}
              aria-label="Next Page"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
