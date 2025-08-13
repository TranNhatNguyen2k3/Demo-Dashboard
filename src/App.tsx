import { useState } from 'react';
import './App.css';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';

function App() {
  const [activeItem, setActiveItem] = useState('dashboard');

  const getPageTitle = (item: string) => {
    const titles: { [key: string]: string } = {
      dashboard: 'Dashboard Overview',
      devices: 'Device Management',
      assets: 'Asset Management',
      telemetry: 'Telemetry Data',
      alarms: 'Alarms & Notifications',
      analytics: 'Analytics & Reports',
      dashboards: 'Custom Dashboards',
      customers: 'Customer Management',
      security: 'Security Settings',
      settings: 'System Settings',
    };
    return titles[item] || 'Dashboard';
  };

  const renderContent = () => {
    switch (activeItem) {
      case 'dashboard':
        return <Dashboard />;
      default:
        return (
          <div className="placeholder-content">
            <h2>{getPageTitle(activeItem)}</h2>
            <p>This section is under development. The main dashboard is fully functional!</p>
          </div>
        );
    }
  };

  return (
    <div className="app">
      <Sidebar activeItem={activeItem} onItemClick={setActiveItem} />
      <div className="main-content">
        <Header title={getPageTitle(activeItem)} />
        <div className="content">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

export default App;
