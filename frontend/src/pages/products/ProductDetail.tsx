import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productApi, Product, StockMovement } from '../../api/product.api';
import { inventoryApi } from '../../api/inventory.api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const [product, setProduct] = useState<(Product & { stockMovements: StockMovement[] }) | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showMovementForm, setShowMovementForm] = useState(false);
  const [movementForm, setMovementForm] = useState({ quantityChanged: '', movementType: 'IN' as 'IN' | 'OUT', reason: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => { if (id) loadProduct(id); }, [id]);

  const loadProduct = async (productId: string) => {
    try {
      const response = await productApi.getById(productId);
      setProduct(response.data);
    } catch {
      showToast('Failed to load product', 'error');
      navigate('/products');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setIsSubmitting(true);
    try {
      await inventoryApi.recordMovement({
        productId: id,
        quantityChanged: parseInt(movementForm.quantityChanged),
        movementType: movementForm.movementType,
        reason: movementForm.reason,
      });
      showToast(`Stock ${movementForm.movementType === 'IN' ? 'added' : 'removed'} successfully`, 'success');
      setShowMovementForm(false);
      setMovementForm({ quantityChanged: '', movementType: 'IN', reason: '' });
      loadProduct(id);
    } catch (error: any) {
      showToast(error.response?.data?.error || 'Failed to record movement', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  if (isLoading) return <div className="page-container"><div className="loading-spinner"><div className="spinner" /></div></div>;
  if (!product) return null;

  const stockStatus = product.currentStock <= 0 ? 'Out of Stock'
    : product.currentStock <= product.minStockAlert ? 'Low Stock' : 'In Stock';
  const stockClass = product.currentStock <= 0 ? 'badge-danger'
    : product.currentStock <= product.minStockAlert ? 'badge-warning' : 'badge-success';

  return (
    <div className="page-container page-enter">
      <div className="page-header">
        <div>
          <h1>{product.name}</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', fontFamily: 'monospace' }}>{product.sku}</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-secondary" onClick={() => navigate('/products')}>← Back</button>
          {hasRole('ADMIN', 'WAREHOUSE') && (
            <>
              <button className="btn btn-success" onClick={() => { setMovementForm({ ...movementForm, movementType: 'IN' }); setShowMovementForm(true); }}>+ Stock In</button>
              <button className="btn btn-danger" onClick={() => { setMovementForm({ ...movementForm, movementType: 'OUT' }); setShowMovementForm(true); }}>- Stock Out</button>
              <button className="btn btn-primary" onClick={() => navigate(`/products/${id}/edit`)}>Edit</button>
            </>
          )}
        </div>
      </div>

      {/* Stock Movement Modal */}
      {showMovementForm && (
        <div className="modal-overlay" onClick={() => setShowMovementForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Record Stock {movementForm.movementType === 'IN' ? 'In' : 'Out'}</h3>
              <button className="modal-close" onClick={() => setShowMovementForm(false)}>×</button>
            </div>
            <form onSubmit={handleMovement}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Movement Type</label>
                  <select className="form-select" value={movementForm.movementType}
                    onChange={(e) => setMovementForm({ ...movementForm, movementType: e.target.value as 'IN' | 'OUT' })}>
                    <option value="IN">Stock IN</option>
                    <option value="OUT">Stock OUT</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Quantity <span className="required">*</span></label>
                  <input type="number" min="1" className="form-input" value={movementForm.quantityChanged}
                    onChange={(e) => setMovementForm({ ...movementForm, quantityChanged: e.target.value })} required />
                  <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                    Current stock: {product.currentStock}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Reason <span className="required">*</span></label>
                  <input className="form-input" value={movementForm.reason}
                    onChange={(e) => setMovementForm({ ...movementForm, reason: e.target.value })} required
                    placeholder="e.g., Purchase from supplier" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowMovementForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Record Movement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Product Information</h3>
            <span className={`badge ${stockClass}`}>{stockStatus}</span>
          </div>
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-label">Category</div>
              <div className="detail-value">{product.category}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Unit Price</div>
              <div className="detail-value">{formatCurrency(product.unitPrice)}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Current Stock</div>
              <div className="detail-value" style={{ fontSize: '24px', fontWeight: 700 }}>{product.currentStock}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Min Stock Alert</div>
              <div className="detail-value">{product.minStockAlert}</div>
            </div>
            <div className="detail-item detail-full">
              <div className="detail-label">Warehouse Location</div>
              <div className="detail-value">{product.warehouseLocation}</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Stock Movement History</h3>
          </div>
          {product.stockMovements && product.stockMovements.length > 0 ? (
            <div className="table-container" style={{ border: 'none' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Qty</th>
                    <th>Reason</th>
                    <th>By</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {product.stockMovements.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <span className={`badge ${m.movementType === 'IN' ? 'badge-success' : 'badge-danger'}`}>
                          {m.movementType}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{m.movementType === 'IN' ? '+' : '-'}{m.quantityChanged}</td>
                      <td style={{ fontSize: '13px' }}>{m.reason}</td>
                      <td style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>{m.createdBy?.name}</td>
                      <td style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{formatDate(m.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '24px' }}>
              <p>No stock movements recorded yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
