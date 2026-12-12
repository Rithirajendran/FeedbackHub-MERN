import { Menu, LogOut, User } from 'lucide-react';

function Header({ title, subtitle, apiOnline, user, onLogout, isLoggingOut, onMenuClick }) {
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
          <span className="status-text">{apiOnline ? 'API Connected' : 'API Offline'}</span>
        </div>

        {user && (
          <div className="user-pill" title={user.email}>
            <User size={15} />
            <span className="user-pill-name">{user.name}</span>
          </div>
        )}

        {user && (
          <button
            type="button"
            className="btn btn-secondary btn-logout"
            onClick={onLogout}
            disabled={isLoggingOut}
          >
            <LogOut size={15} />
            <span>{isLoggingOut ? 'Signing out...' : 'Logout'}</span>
          </button>
        )}
      </div>
    </header>
  );
}

export default Header;
