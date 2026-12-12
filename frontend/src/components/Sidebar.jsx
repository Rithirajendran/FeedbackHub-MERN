import { NavLink } from 'react-router-dom';
import { LayoutDashboard, MessageSquarePlus, ListFilter, MessageSquareQuote, X } from 'lucide-react';

function Sidebar({ isOpen, onClose }) {
  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/submit', label: 'Submit Feedback', icon: MessageSquarePlus },
    { to: '/feedback', label: 'All Feedback', icon: ListFilter },
  ];

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <div className="brand-logo">
            <div className="brand-icon">
              <MessageSquareQuote size={18} />
            </div>
            <span>FeedbackHub</span>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigation</div>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div>Customer Feedback System</div>
          <div>MERN Stack Application</div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
