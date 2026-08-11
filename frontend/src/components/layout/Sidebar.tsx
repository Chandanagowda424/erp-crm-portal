import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { user, logout, hasRole } = useAuth();

  const navItems = [
    { 
      section: 'Main',
      items: [
        { path: '/dashboard', icon: '📊', label: 'Dashboard', roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'] },
      ]
    },
    {
      section: 'CRM',
      items: [
        { path: '/customers', icon: '👥', label: 'Customers', roles: ['ADMIN', 'SALES'] },
      ]
    },
    {
      section: 'Inventory',
      items: [
        { path: '/products', icon: '📦', label: 'Products', roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'] },
        { path: '/stock-movements', icon: '🔄', label: 'Stock Movements', roles: ['ADMIN', 'WAREHOUSE'] },
      ]
    },
    {
      section: 'Sales',
      items: [
        { path: '/challans', icon: '📋', label: 'Sales Challans', roles: ['ADMIN', 'SALES', 'ACCOUNTS'] },
      ]
    },
  ];

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99,
        display: 'none',
      }} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">E</div>
          <div>
            <div className="logo-text">ERP CRM</div>
            <span className="logo-subtitle">Operations Portal</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((section) => {
            const visibleItems = section.items.filter(item => 
              item.roles.some(role => hasRole(role))
            );
            if (visibleItems.length === 0) return null;

            return (
              <div key={section.section} className="nav-section">
                <div className="nav-section-title">{section.section}</div>
                {visibleItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    onClick={onClose}
                  >
                    <span className="nav-icon">{item.icon}</span>
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user ? getInitials(user.name) : '?'}</div>
            <div className="user-details">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role?.toLowerCase()}</div>
            </div>
            <button className="logout-btn" onClick={logout} title="Logout">
              ⏻
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
