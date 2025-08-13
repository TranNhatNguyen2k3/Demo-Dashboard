import React from 'react';
import './Sidebar.css';
import { 
  BarChart3, 
  Gauge, 
  Settings, 
  Users, 
  Shield, 
  Database,
  Activity,
  Zap,
  Home,
  Bell
} from 'lucide-react';

interface SidebarProps {
  activeItem: string;
  onItemClick: (item: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeItem, onItemClick }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'devices', label: 'Devices', icon: Zap },
    { id: 'assets', label: 'Assets', icon: Database },
    { id: 'telemetry', label: 'Telemetry', icon: Activity },
    { id: 'alarms', label: 'Alarms', icon: Bell },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'dashboards', label: 'Dashboards', icon: Gauge },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <h2>ThingsBoard</h2>
        </div>
      </div>
      
      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <div
              key={item.id}
              className={`nav-item ${activeItem === item.id ? 'active' : ''}`}
              onClick={() => onItemClick(item.id)}
            >
              <IconComponent size={20} />
              <span>{item.label}</span>
            </div>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;
