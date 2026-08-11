import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { customerApi } from '../api/customer.api';
import { productApi } from '../api/product.api';
import { challanApi } from '../api/challan.api';

export default function Dashboard() {
  const { user, hasRole } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalProducts: 0,
    lowStockCount: 0,
    totalChallans: 0,
    draftChallans: 0,
  });
  const [recentChallans, setRecentChallans] = useState<any[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const promises: Promise<any>[] = [];

      if (hasRole('ADMIN', 'SALES')) {
        promises.push(customerApi.list({ limit: 1 }).then(r => r.data));
      } else {
        promises.push(Promise.resolve(null));
      }

      promises.push(productApi.list({ limit: 1 }).then(r => r.data));

      if (hasRole('ADMIN', 'WAREHOUSE')) {
        promises.push(productApi.getLowStock().then(r => r.data));
      } else {
        promises.push(Promise.resolve([]));
      }

      if (hasRole('ADMIN', 'SALES', 'ACCOUNTS')) {
        promises.push(challanApi.list({ limit: 5 }).then(r => r.data));
        promises.push(challanApi.list({ status: 'DRAFT', limit: 1 }).then(r => r.data));
      } else {
        promises.push(Promise.resolve(null));
        promises.push(Promise.resolve(null));
      }

      const [customersData, productsData, lowStock, challansData, draftData] = await Promise.all(promises);

      setStats({
        totalCustomers: customersData?.pagination?.total || 0,
        totalProducts: productsData?.pagination?.total || 0,
        lowStockCount: Array.isArray(lowStock) ? lowStock.length : 0,
        totalChallans: challansData?.pagination?.total || 0,
        draftChallans: draftData?.pagination?.total || 0,
      });

      if (Array.isArray(lowStock)) {
        setLowStockProducts(lowStock.slice(0, 5));
      }

      if (challansData?.data) {
        setRecentChallans(challansData.data.slice(0, 5));
      }
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="page-container">
        <div className="loading-spinner"><div className="spinner" /></div>
      </div>
    );
  }

  return (
    <div className="page-container page-enter">
      <div className="page-header">
        <div>
          <h1>Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', marginTop: '4px' }}>
            Here's what's happening with your business today
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {hasRole('ADMIN', 'SALES') && (
          <div className="stat-card accent" onClick={() => navigate('/customers')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon">👥</div>
            <div className="stat-value">{stats.totalCustomers}</div>
            <div className="stat-label">Total Customers</div>
          </div>
        )}

        <div className="stat-card secondary" onClick={() => navigate('/products')} style={{ cursor: 'pointer' }}>
          <div className="stat-icon">📦</div>
          <div className="stat-value">{stats.totalProducts}</div>
          <div className="stat-label">Total Products</div>
        </div>

        {hasRole('ADMIN', 'WAREHOUSE') && (
          <div className="stat-card warning">
            <div className="stat-icon">⚠️</div>
            <div className="stat-value">{stats.lowStockCount}</div>
            <div className="stat-label">Low Stock Alerts</div>
          </div>
        )}

        {hasRole('ADMIN', 'SALES', 'ACCOUNTS') && (
          <div className="stat-card success" onClick={() => navigate('/challans')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon">📋</div>
            <div className="stat-value">{stats.totalChallans}</div>
            <div className="stat-label">Total Challans</div>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: hasRole('ADMIN', 'WAREHOUSE') ? '1fr 1fr' : '1fr', gap: '24px' }}>
        {/* Recent Challans */}
        {hasRole('ADMIN', 'SALES', 'ACCOUNTS') && recentChallans.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Recent Challans</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/challans')}>View All →</button>
            </div>
            <div className="table-container" style={{ border: 'none' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Challan #</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentChallans.map((challan) => (
                    <tr key={challan.id} onClick={() => navigate(`/challans/${challan.id}`)} style={{ cursor: 'pointer' }}>
                      <td style={{ fontWeight: 600, color: 'var(--color-accent-light)' }}>{challan.challanNumber}</td>
                      <td>{challan.customer?.name}</td>
                      <td>{formatCurrency(challan.totalAmount)}</td>
                      <td>
                        <span className={`badge ${
                          challan.status === 'CONFIRMED' ? 'badge-success' :
                          challan.status === 'DRAFT' ? 'badge-warning' : 'badge-danger'
                        }`}>
                          {challan.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Low Stock Alerts */}
        {hasRole('ADMIN', 'WAREHOUSE') && lowStockProducts.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">⚠️ Low Stock Alerts</h3>
            </div>
            <div className="table-container" style={{ border: 'none' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Stock</th>
                    <th>Min Alert</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockProducts.map((product) => (
                    <tr key={product.id} onClick={() => navigate(`/products/${product.id}`)} style={{ cursor: 'pointer' }}>
                      <td>{product.name}</td>
                      <td style={{ color: 'var(--color-text-muted)', fontFamily: 'monospace', fontSize: '12px' }}>{product.sku}</td>
                      <td>
                        <span className="badge badge-danger">{product.currentStock}</span>
                      </td>
                      <td style={{ color: 'var(--color-text-muted)' }}>{product.minStockAlert}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
