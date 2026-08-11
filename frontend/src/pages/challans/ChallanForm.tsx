import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { customerApi, Customer } from '../../api/customer.api';
import { productApi, Product } from '../../api/product.api';
import { challanApi } from '../../api/challan.api';
import { useToast } from '../../context/ToastContext';

interface ChallanItemRow {
  productId: string;
  product: Product | null;
  quantity: number;
}

export default function ChallanForm() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [items, setItems] = useState<ChallanItemRow[]>([{ productId: '', product: null, quantity: 1 }]);
  const [isSaving, setIsSaving] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');

  useEffect(() => {
    customerApi.list({ limit: 100 }).then(r => setCustomers(r.data.data)).catch(() => {});
    productApi.list({ limit: 100 }).then(r => setProducts(r.data.data)).catch(() => {});
  }, []);

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
    c.businessName.toLowerCase().includes(customerSearch.toLowerCase())
  );

  const addItem = () => setItems([...items, { productId: '', product: null, quantity: 1 }]);

  const removeItem = (index: number) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: string, value: string | number) => {
    const updated = [...items];
    if (field === 'productId') {
      const product = products.find(p => p.id === value) || null;
      updated[index] = { ...updated[index], productId: value as string, product };
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
    setItems(updated);
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => {
      if (item.product) {
        return sum + item.product.unitPrice * item.quantity;
      }
      return sum;
    }, 0);
  };

  const calculateTotalQty = () => items.reduce((sum, item) => sum + item.quantity, 0);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount);

  const handleSave = async (status: 'DRAFT' | 'CONFIRMED') => {
    if (!selectedCustomerId) {
      showToast('Please select a customer', 'error');
      return;
    }

    const validItems = items.filter(item => item.productId && item.quantity > 0);
    if (validItems.length === 0) {
      showToast('Please add at least one product', 'error');
      return;
    }

    setIsSaving(true);
    try {
      await challanApi.create({
        customerId: selectedCustomerId,
        items: validItems.map(item => ({ productId: item.productId, quantity: item.quantity })),
        status,
      });
      showToast(`Challan ${status === 'CONFIRMED' ? 'confirmed' : 'saved as draft'} successfully`, 'success');
      navigate('/challans');
    } catch (error: any) {
      showToast(error.response?.data?.error || 'Failed to create challan', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="page-container page-enter">
      <div className="page-header">
        <h1>New Sales Challan</h1>
        <button className="btn btn-secondary" onClick={() => navigate('/challans')}>← Back</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px' }}>
        {/* Main Form */}
        <div>
          {/* Customer Selection */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <div className="card-header">
              <h3 className="card-title">1. Select Customer</h3>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <input
                className="form-input"
                placeholder="Search customer by name or business..."
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                style={{ marginBottom: '12px' }}
              />
              <select className="form-select" value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)} style={{ width: '100%' }}>
                <option value="">-- Select Customer --</option>
                {filteredCustomers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} — {c.businessName}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Product Items */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">2. Add Products</h3>
              <button className="btn btn-secondary btn-sm" onClick={addItem}>+ Add Item</button>
            </div>

            <div className="table-container" style={{ border: 'none' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th style={{ width: '40%' }}>Product</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th style={{ width: '100px' }}>Qty</th>
                    <th>Subtotal</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr key={index}>
                      <td>
                        <select className="form-select" value={item.productId}
                          onChange={(e) => updateItem(index, 'productId', e.target.value)}
                          style={{ fontSize: '13px' }}>
                          <option value="">Select product...</option>
                          {products.map(p => (
                            <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                          ))}
                        </select>
                      </td>
                      <td style={{ fontSize: '13px' }}>{item.product ? formatCurrency(item.product.unitPrice) : '—'}</td>
                      <td>
                        {item.product && (
                          <span className={`badge ${item.product.currentStock <= item.product.minStockAlert ? 'badge-warning' : 'badge-success'}`}>
                            {item.product.currentStock}
                          </span>
                        )}
                      </td>
                      <td>
                        <input type="number" min="1" className="form-input" value={item.quantity}
                          onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                          style={{ width: '80px', textAlign: 'center' }} />
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        {item.product ? formatCurrency(item.product.unitPrice * item.quantity) : '—'}
                      </td>
                      <td>
                        <button className="btn btn-ghost btn-sm" onClick={() => removeItem(index)}
                          disabled={items.length === 1} style={{ color: 'var(--color-danger)' }}>✕</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Summary Sidebar */}
        <div>
          <div className="card" style={{ position: 'sticky', top: 'calc(var(--header-height) + 24px)' }}>
            <h3 className="card-title" style={{ marginBottom: '16px' }}>Order Summary</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-muted)', fontSize: '14px' }}>Customer</span>
                <span style={{ fontSize: '14px', fontWeight: 500 }}>
                  {selectedCustomerId ? customers.find(c => c.id === selectedCustomerId)?.name : '—'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-muted)', fontSize: '14px' }}>Items</span>
                <span style={{ fontSize: '14px', fontWeight: 500 }}>{items.filter(i => i.productId).length}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-muted)', fontSize: '14px' }}>Total Quantity</span>
                <span style={{ fontSize: '14px', fontWeight: 500 }}>{calculateTotalQty()}</span>
              </div>

              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '12px', marginTop: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '16px', fontWeight: 600 }}>Total Amount</span>
                  <span style={{ fontSize: '20px', fontWeight: 800, color: 'var(--color-accent-light)' }}>
                    {formatCurrency(calculateTotal())}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '24px' }}>
              <button className="btn btn-secondary" onClick={() => handleSave('DRAFT')} disabled={isSaving}>
                💾 Save as Draft
              </button>
              <button className="btn btn-success" onClick={() => handleSave('CONFIRMED')} disabled={isSaving}>
                ✓ Confirm & Deduct Stock
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
