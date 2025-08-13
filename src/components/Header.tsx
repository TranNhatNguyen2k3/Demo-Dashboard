import React from 'react';
import './Header.css';
import { Search, Bell, User, Settings } from 'lucide-react';

interface HeaderProps {
  title: string;
}

const Header: React.FC<HeaderProps> = ({ title }) => {
  return (
    <div className="header">
      <div className="header-left">
        <h1 className="header-title">{title}</h1>
      </div>
      
      <div className="header-right">
        <div className="search-box">
          <Search size={16} />
          <input type="text" placeholder="Search devices, dashboards..." />
        </div>
        
        <div className="header-actions">
          <div className="action-item">
            <Bell size={20} />
            <span className="notification-badge">3</span>
          </div>
          
          <div className="action-item">
            <Settings size={20} />
          </div>
          
          <div className="user-profile">
            <User size={20} />
            <span>Admin</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
