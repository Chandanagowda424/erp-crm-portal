import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { productApi, Product, ProductFilters } from '../../api/product.api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [filters, setFilters] = useState<ProductFilters>({ page: 1, limit: 10 });
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    loadProducts();
  }, [filters]);

  useEffect(() => {
    productApi.getCategories().then(r => setCategories(r.data)).catch(() => {});
  }, []);

  const loadProducts = async () => {
    setIsLoading(true);
    try {
      const response = await productApi.list(filters);
      setProducts(response.data.data);
      setPagination(response.data.pagination);
    } catch (error: any) {
      showToast('Failed to load products', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = () => setFilters({ ...filters, search: searchTerm, page: 1 });

  const getStockStatus = (product: Product) => {
    if (product.currentStock <= 0) return { class: 'badge-danger', label: 'Out of Stock' };
    if (product.currentStock <= product.minStockAlert) return { class: 'badge-warning', label: 'Low Stock' };
    return { class: 'badge-success', label: 'In Stock' };
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount);

  return (
    <div className="page-container page-enter">
      <div className="page-header">
        <h1>Products</h1>
        {hasRole('ADMIN', 'WAREHOUSE') && (
          <div className="page-header-actions">
            <button className="btn btn-primary" onClick={() => navigate('/products/new')}>+ Add Product</button>
          </div>
        )}
      </div>

      <div className="filters-row">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input type="text" placeholder="Search products..." value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()} />
        </div>
        <select className="filter-select" value={filters.category || ''}
          onChange={(e) => setFilters({ ...filters, category: e.target.value || undefined, page: 1 })}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="loading-spinner"><div className="spinner" /></div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <h3>No products found</h3>
          <p>Add your first product to get started</p>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Unit Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Location</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const stockStatus = getStockStatus(product);
                  return (
                    <tr key={product.id}>
                      <td style={{ fontWeight: 600 }}>{product.name}</td>
                      <td style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--color-text-muted)' }}>{product.sku}</td>
                      <td><span className="badge badge-neutral">{product.category}</span></td>
                      <td>{formatCurrency(product.unitPrice)}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 600 }}>{product.currentStock}</span>
                          <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>/ min {product.minStockAlert}</span>
                        </div>
                      </td>
                      <td><span className={`badge ${stockStatus.class}`}>{stockStatus.label}</span></td>
                      <td style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>{product.warehouseLocation}</td>
                      <td>
                        <div className="table-actions">
                          <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/products/${product.id}`)}>View</button>
                          {hasRole('ADMIN', 'WAREHOUSE') && (
                            <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/products/${product.id}/edit`)}>Edit</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
