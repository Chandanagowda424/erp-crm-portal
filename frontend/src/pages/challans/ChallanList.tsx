import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { challanApi, Challan, ChallanFilters } from '../../api/challan.api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function ChallanList() {
  const [challans, setChallans] = useState<Challan[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [filters, setFilters] = useState<ChallanFilters>({ page: 1, limit: 10 });
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const { showToast } = useToast();

  useEffect(() => { loadChallans(); }, [filters]);

  const loadChallans = async () => {
    setIsLoading(true);
    try {
      const response = await challanApi.list(filters);
      setChallans(response.data.data);
      setPagination(response.data.pagination);
    } catch {
      showToast('Failed to load challans', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  const statusBadge = (status: string) => {
    const cls: Record<string, string> = { CONFIRMED: 'badge-success', DRAFT: 'badge-warning', CANCELLED: 'badge-danger' };
    return <span className={`badge ${cls[status] || 'badge-neutral'}`}>{status}</span>;
  };

  return (
    <div className="page-container page-enter">
      <div className="page-header">
        <h1>Sales Challans</h1>
        {hasRole('ADMIN', 'SALES') && (
          <div className="page-header-actions">
            <button className="btn btn-primary" onClick={() => navigate('/challans/new')}>+ New Challan</button>
          </div>
        )}
      </div>

      <div className="filters-row">
        <select className="filter-select" value={filters.status || ''}
          onChange={(e) => setFilters({ ...filters, status: e.target.value || undefined, page: 1 })}>
          <option value="">All Status</option>
          <option value="DRAFT">Draft</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {isLoading ? (
        <div className="loading-spinner"><div className="spinner" /></div>
      ) : challans.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No challans found</h3>
          <p>Create your first sales challan to get started</p>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Challan #</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total Qty</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Created By</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {challans.map((challan) => (
                  <tr key={challan.id}>
                    <td style={{ fontWeight: 600, color: 'var(--color-accent-light)' }}>{challan.challanNumber}</td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{challan.customer?.name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{challan.customer?.businessName}</div>
                    </td>
                    <td>{challan._count?.items || '—'}</td>
                    <td>{challan.totalQuantity}</td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(challan.totalAmount)}</td>
                    <td>{statusBadge(challan.status)}</td>
                    <td style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>{challan.createdBy?.name}</td>
                    <td style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>{formatDate(challan.createdAt)}</td>
                    <td>
                      <div className="table-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/challans/${challan.id}`)}>View</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.totalPages > 1 && (
            <div className="pagination">
              <div className="pagination-info">
                Showing {(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
              </div>
              <div className="pagination-controls">
                <button className="pagination-btn" disabled={pagination.page === 1}
                  onClick={() => setFilters({ ...filters, page: pagination.page - 1 })}>←</button>
                {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => i + 1).map((p) => (
                  <button key={p} className={`pagination-btn ${p === pagination.page ? 'active' : ''}`}
                    onClick={() => setFilters({ ...filters, page: p })}>{p}</button>
                ))}
                <button className="pagination-btn" disabled={pagination.page === pagination.totalPages}
                  onClick={() => setFilters({ ...filters, page: pagination.page + 1 })}>→</button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
