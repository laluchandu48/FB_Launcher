import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Target, 
  Layers, 
  Image, 
  Search, 
  BarChart3,
  DollarSign,
  LogOut,
  Link2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const Sidebar = () => {
  const location = useLocation();
  const { user, logout } = useAuth();

  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/campaigns', icon: Target, label: 'Campaigns' },
    { path: '/adsets', icon: Layers, label: 'Ad Sets' },
    { path: '/ads', icon: Image, label: 'Ads' },
    { path: '/ad-library', icon: Search, label: 'Ad Library' },
    { path: '/reports', icon: BarChart3, label: 'Reports' }
  ];

  if (user?.role === 'admin') {
    menuItems.push({ path: '/revenue-sources', icon: DollarSign, label: 'Revenue Sources' });
    menuItems.push({ path: '/integrations', icon: Link2, label: 'Integrations' });
  }

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <Target size={28} color="#1877f2" />
          <span>Arbitrage Pro</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`sidebar-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="user-details">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role}</div>
          </div>
        </div>
        <button className="logout-btn" onClick={logout}>
          <LogOut size={18} />
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
