import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { challanApi, Challan } from '../../api/challan.api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function ChallanDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const [challan, setChallan] = useState<Challan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isActioning, setIsActioning] = useState(false);

  useEffect(() => { if (id) loadChallan(id); }, [id]);

  const loadChallan = async (challanId: string) => {
    try {
      const response = await challanApi.getById(challanId);
      setChallan(response.data);
    } catch {
      showToast('Failed to load challan', 'error');
      navigate('/challans');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!id || !confirm('Confirm this challan? Stock will be deducted for all items.')) return;
    setIsActioning(true);
    try {
      await challanApi.confirm(id);
      showToast('Challan confirmed. Stock has been deducted.', 'success');
      loadChallan(id);
    } catch (error: any) {
      showToast(error.response?.data?.error || 'Failed to confirm challan', 'error');
    } finally {
      setIsActioning(false);
    }
  };

  const handleCancel = async () => {
    if (!id || !confirm('Cancel this challan? This action cannot be undone.')) return;
    setIsActioning(true);
    try {
      await challanApi.cancel(id);
      showToast('Challan cancelled', 'success');
      loadChallan(id);
    } catch (error: any) {
      showToast(error.response?.data?.error || 'Failed to cancel challan', 'error');
    } finally {
      setIsActioning(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!id) return;
    try {
      const response = await challanApi.downloadPDF(id);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Challan-${challan?.challanNumber || id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      showToast('PDF downloaded successfully', 'success');
    } catch {
      showToast('Failed to download PDF', 'error');
    }
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  if (isLoading) return <div className="page-container"><div className="loading-spinner"><div className="spinner" /></div></div>;
  if (!challan) return null;

  const statusClass: Record<string, string> = { CONFIRMED: 'badge-success', DRAFT: 'badge-warning', CANCELLED: 'badge-danger' };

  return (
    <div className="page-container page-enter">
      <div className="page-header">
        <div>
          <h1>Challan {challan.challanNumber}</h1>
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <span className={`badge ${statusClass[challan.status]}`}>{challan.status}</span>
          </div>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-secondary" onClick={() => navigate('/challans')}>← Back</button>
          <button className="btn btn-primary" onClick={handleDownloadPDF}>
            📄 Download PDF
          </button>
          {challan.status === 'DRAFT' && hasRole('ADMIN', 'SALES') && (
            <button className="btn btn-success" onClick={handleConfirm} disabled={isActioning}>
              ✓ Confirm Challan
            </button>
          )}
          {challan.status !== 'CANCELLED' && hasRole('ADMIN') && (
            <button className="btn btn-danger" onClick={handleCancel} disabled={isActioning}>
              ✕ Cancel
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
        {/* Challan Info */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Challan Details</h3>
          </div>
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-label">Challan Number</div>
              <div className="detail-value" style={{ fontFamily: 'monospace', fontWeight: 700 }}>{challan.challanNumber}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Status</div>
              <div className="detail-value"><span className={`badge ${statusClass[challan.status]}`}>{challan.status}</span></div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Created By</div>
              <div className="detail-value">{challan.createdBy?.name}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Created Date</div>
              <div className="detail-value">{formatDate(challan.createdAt)}</div>
            </div>
          </div>
        </div>

        {/* Customer Info */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Customer Information</h3>
          </div>
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-label">Name</div>
              <div className="detail-value">{challan.customer?.name}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Business</div>
              <div className="detail-value">{challan.customer?.businessName}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Items</h3>
          <span className="badge badge-neutral">{challan.items?.length || 0} items</span>
        </div>

        <div className="table-container" style={{ border: 'none' }}>
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Product</th>
                <th>SKU</th>
                <th>Unit Price</th>
                <th>Quantity</th>
                <th>Line Total</th>
              </tr>
            </thead>
            <tbody>
              {challan.items?.map((item, index) => (
                <tr key={item.id}>
                  <td style={{ color: 'var(--color-text-muted)' }}>{index + 1}</td>
                  <td style={{ fontWeight: 600 }}>{item.productNameSnapshot}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--color-text-muted)' }}>{item.productSkuSnapshot}</td>
                  <td>{formatCurrency(item.productPriceSnapshot)}</td>
                  <td style={{ fontWeight: 600 }}>{item.quantity}</td>
                  <td style={{ fontWeight: 700, color: 'var(--color-accent-light)' }}>{formatCurrency(item.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ borderTop: '2px solid var(--color-border)' }}>
                <td colSpan={4} style={{ textAlign: 'right', fontWeight: 600, fontSize: '16px' }}>Total</td>
                <td style={{ fontWeight: 700, fontSize: '16px' }}>{challan.totalQuantity}</td>
                <td style={{ fontWeight: 800, fontSize: '18px', color: 'var(--color-accent-light)' }}>{formatCurrency(challan.totalAmount)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
