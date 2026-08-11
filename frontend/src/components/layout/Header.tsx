import { useLocation } from 'react-router-dom';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/customers': 'Customers',
  '/products': 'Products',
  '/stock-movements': 'Stock Movements',
  '/challans': 'Sales Challans',
};

export default function Header({ onMenuToggle }: { onMenuToggle: () => void }) {
  const location = useLocation();
  
  const getTitle = () => {
    for (const [path, title] of Object.entries(pageTitles)) {
      if (location.pathname.startsWith(path)) return title;
    }
    return 'Dashboard';
  };

  return (
    <header className="header">
      <div className="header-left">
        <button className="btn btn-ghost btn-icon mobile-menu-btn" onClick={onMenuToggle}
          style={{ display: 'none' }}>
          ☰
        </button>
        <div className="header-breadcrumb">
          Home / <span>{getTitle()}</span>
        </div>
      </div>
    </header>
  );
}
