import { Menu } from 'lucide-react';

function Header({ title, subtitle, apiOnline, onMenuClick }) {
  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <div className="header-title">{title}</div>
          <div className="header-subtitle">{subtitle}</div>
        </div>
      </div>

      <div className="header-actions">
        <div className="status-pill" title="Backend API status">
          <span className={`status-dot ${apiOnline ? '' : 'offline'}`} />
          <span>{apiOnline ? 'API Connected' : 'API Offline'}</span>
        </div>
      </div>
    </header>
  );
}

export default Header;
