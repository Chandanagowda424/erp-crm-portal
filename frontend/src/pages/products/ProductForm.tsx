import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productApi } from '../../api/product.api';
import { useToast } from '../../context/ToastContext';

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: '',
    unitPrice: '',
    currentStock: '0',
    minStockAlert: '10',
    warehouseLocation: '',
  });

  useEffect(() => {
    if (isEdit && id) loadProduct(id);
  }, [id]);

  const loadProduct = async (productId: string) => {
    setIsLoading(true);
    try {
      const response = await productApi.getById(productId);
      const p = response.data;
      setForm({
        name: p.name,
        sku: p.sku,
        category: p.category,
        unitPrice: String(p.unitPrice),
        currentStock: String(p.currentStock),
        minStockAlert: String(p.minStockAlert),
        warehouseLocation: p.warehouseLocation,
      });
    } catch {
      showToast('Failed to load product', 'error');
      navigate('/products');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const data = {
        name: form.name,
        sku: form.sku,
        category: form.category,
        unitPrice: parseFloat(form.unitPrice),
        currentStock: parseInt(form.currentStock),
        minStockAlert: parseInt(form.minStockAlert),
        warehouseLocation: form.warehouseLocation,
      };

      if (isEdit && id) {
        await productApi.update(id, data);
        showToast('Product updated successfully', 'success');
      } else {
        await productApi.create(data);
        showToast('Product created successfully', 'success');
      }
      navigate('/products');
    } catch (error: any) {
      const msg = error.response?.data?.details?.map((d: any) => d.message).join(', ')
        || error.response?.data?.error
        || 'Failed to save product';
      showToast(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="page-container"><div className="loading-spinner"><div className="spinner" /></div></div>;

  return (
    <div className="page-container page-enter">
      <div className="page-header">
        <h1>{isEdit ? 'Edit Product' : 'Add Product'}</h1>
      </div>

      <div className="card" style={{ maxWidth: '800px' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="name">Product Name <span className="required">*</span></label>
              <input id="name" name="name" className="form-input" value={form.name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="sku">SKU / Code <span className="required">*</span></label>
              <input id="sku" name="sku" className="form-input" value={form.sku} onChange={handleChange} required placeholder="e.g., ELEC-001" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="category">Category <span className="required">*</span></label>
              <input id="category" name="category" className="form-input" value={form.category} onChange={handleChange} required placeholder="e.g., Electronics" />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="unitPrice">Unit Price (₹) <span className="required">*</span></label>
              <input id="unitPrice" name="unitPrice" type="number" step="0.01" min="0" className="form-input" value={form.unitPrice} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-row">
            {!isEdit && (
              <div className="form-group">
                <label className="form-label" htmlFor="currentStock">Initial Stock</label>
                <input id="currentStock" name="currentStock" type="number" min="0" className="form-input" value={form.currentStock} onChange={handleChange} />
              </div>
            )}
            <div className="form-group">
              <label className="form-label" htmlFor="minStockAlert">Min Stock Alert</label>
              <input id="minStockAlert" name="minStockAlert" type="number" min="0" className="form-input" value={form.minStockAlert} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="warehouseLocation">Warehouse Location <span className="required">*</span></label>
            <input id="warehouseLocation" name="warehouseLocation" className="form-input" value={form.warehouseLocation} onChange={handleChange} required placeholder="e.g., Warehouse A - Rack 3" />
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/products')}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              {isSaving ? 'Saving...' : (isEdit ? 'Update Product' : 'Create Product')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
