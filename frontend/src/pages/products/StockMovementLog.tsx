import { useState, useEffect } from 'react';
import { inventoryApi } from '../../api/inventory.api';
import { StockMovement } from '../../api/product.api';
import { useToast } from '../../context/ToastContext';

export default function StockMovementLog() {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [filters, setFilters] = useState<{ page?: number; limit?: number; movementType?: string }>({ page: 1, limit: 20 });
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => { loadMovements(); }, [filters]);

  const loadMovements = async () => {
    setIsLoading(true);
    try {
      const response = await inventoryApi.listMovements(filters);
      setMovements(response.data.data);
      setPagination(response.data.pagination);
    } catch {
      showToast('Failed to load movements', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="page-container page-enter">
      <div className="page-header">
        <h1>Stock Movements</h1>
      </div>

      <div className="filters-row">
        <select className="filter-select" value={filters.movementType || ''}
          onChange={(e) => setFilters({ ...filters, movementType: e.target.value || undefined, page: 1 })}>
          <option value="">All Types</option>
          <option value="IN">Stock IN</option>
          <option value="OUT">Stock OUT</option>
        </select>
      </div>

      {isLoading ? (
        <div className="loading-spinner"><div className="spinner" /></div>
      ) : movements.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔄</div>
          <h3>No stock movements</h3>
          <p>Stock movements will appear here when products are added or removed from inventory.</p>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Reason</th>
                  <th>By</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {movements.map((m) => (
                  <tr key={m.id}>
                    <td style={{ fontWeight: 600 }}>{m.product?.name}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--color-text-muted)' }}>{m.product?.sku}</td>
                    <td><span className={`badge ${m.movementType === 'IN' ? 'badge-success' : 'badge-danger'}`}>{m.movementType}</span></td>
                    <td style={{ fontWeight: 600 }}>{m.movementType === 'IN' ? '+' : '-'}{m.quantityChanged}</td>
                    <td style={{ fontSize: '13px' }}>{m.reason}</td>
                    <td style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>{m.createdBy?.name}</td>
                    <td style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{formatDate(m.createdAt)}</td>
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
