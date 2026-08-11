import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { customerApi, Customer, CustomerFilters } from '../../api/customer.api';
import { useToast } from '../../context/ToastContext';

export default function CustomerList() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [filters, setFilters] = useState<CustomerFilters>({ page: 1, limit: 10 });
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    loadCustomers();
  }, [filters]);

  const loadCustomers = async () => {
    setIsLoading(true);
    try {
      const response = await customerApi.list(filters);
      setCustomers(response.data.data);
      setPagination(response.data.pagination);
    } catch (error: any) {
      showToast(error.response?.data?.error || 'Failed to load customers', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = () => {
    setFilters({ ...filters, search: searchTerm, page: 1 });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  const statusBadge = (status: string) => {
    const classes: Record<string, string> = {
      ACTIVE: 'badge-success',
      LEAD: 'badge-warning',
      INACTIVE: 'badge-danger',
    };
    return <span className={`badge ${classes[status] || 'badge-neutral'}`}>{status}</span>;
  };

  const typeBadge = (type: string) => {
    const classes: Record<string, string> = {
      WHOLESALE: 'badge-accent',
      RETAIL: 'badge-info',
      DISTRIBUTOR: 'badge-neutral',
    };
    return <span className={`badge ${classes[type] || 'badge-neutral'}`}>{type}</span>;
  };

  return (
    <div className="page-container page-enter">
      <div className="page-header">
        <h1>Customers</h1>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => navigate('/customers/new')}>
            + Add Customer
          </button>
        </div>
      </div>

      <div className="filters-row">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        <select
          className="filter-select"
          value={filters.status || ''}
          onChange={(e) => setFilters({ ...filters, status: e.target.value || undefined, page: 1 })}
        >
          <option value="">All Status</option>
          <option value="LEAD">Lead</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
        <select
          className="filter-select"
          value={filters.customerType || ''}
          onChange={(e) => setFilters({ ...filters, customerType: e.target.value || undefined, page: 1 })}
        >
          <option value="">All Types</option>
          <option value="RETAIL">Retail</option>
          <option value="WHOLESALE">Wholesale</option>
          <option value="DISTRIBUTOR">Distributor</option>
        </select>
      </div>

      {isLoading ? (
        <div className="loading-spinner"><div className="spinner" /></div>
      ) : customers.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👥</div>
          <h3>No customers found</h3>
          <p>Add your first customer to get started</p>
          <button className="btn btn-primary" onClick={() => navigate('/customers/new')}>+ Add Customer</button>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Business</th>
                  <th>Contact</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Follow-up</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{customer.name}</div>
                    </td>
                    <td style={{ color: 'var(--color-text-secondary)' }}>{customer.businessName}</td>
                    <td>
                      <div style={{ fontSize: '13px' }}>{customer.email}</div>
                      <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{customer.mobile}</div>
                    </td>
                    <td>{typeBadge(customer.customerType)}</td>
                    <td>{statusBadge(customer.status)}</td>
                    <td style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
                      {customer.followUpDate
                        ? new Date(customer.followUpDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
                        : '—'}
                    </td>
                    <td>
                      <div className="table-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/customers/${customer.id}`)}>
                          View
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/customers/${customer.id}/edit`)}>
                          Edit
                        </button>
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
                <button
                  className="pagination-btn"
                  disabled={pagination.page === 1}
                  onClick={() => setFilters({ ...filters, page: pagination.page - 1 })}
                >
                  ←
                </button>
                {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    className={`pagination-btn ${p === pagination.page ? 'active' : ''}`}
                    onClick={() => setFilters({ ...filters, page: p })}
                  >
                    {p}
                  </button>
                ))}
                <button
                  className="pagination-btn"
                  disabled={pagination.page === pagination.totalPages}
                  onClick={() => setFilters({ ...filters, page: pagination.page + 1 })}
                >
                  →
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
