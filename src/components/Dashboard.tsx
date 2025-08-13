import React, { useState } from 'react';
import './Dashboard.css';
import Widget from './Widget';
import MetricCard from './MetricCard';
import AddWidgetModal from './AddWidgetModal';
import RGL, { WidthProvider, type Layout } from 'react-grid-layout';
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { 
  Thermometer, 
  Droplets, 
  Zap, 
  Wifi,
  Activity,
  AlertTriangle,
  Clock,
  Edit3,
  Plus,
  X,
  Save
} from 'lucide-react';

const ReactGridLayout = WidthProvider(RGL);

const Dashboard: React.FC = () => {
  const [isEditMode, setIsEditMode] = useState(false);
  const [showAddWidget, setShowAddWidget] = useState(false);
  const [layout, setLayout] = useState<Layout[]>([
    { i: '1', x: 0, y: 0, w: 6, h: 4 },
    { i: '2', x: 6, y: 0, w: 4, h: 4 },
    { i: '3', x: 0, y: 4, w: 8, h: 4 },
    { i: '4', x: 8, y: 4, w: 4, h: 4 },
  ]);
  const [widgets, setWidgets] = useState([
    { id: '1', type: 'temperature', title: 'Temperature Trend' },
    { id: '2', type: 'deviceStatus', title: 'Device Status' },
    { id: '3', type: 'energy', title: 'Energy Consumption vs Production' },
    { id: '4', type: 'alerts', title: 'Recent Alerts' },
  ]);

  // Định nghĩa kích thước cố định cho từng loại widget
  const widgetSizes = {
    temperature: { w: 6, h: 4 },
    deviceStatus: { w: 4, h: 4 },
    energy: { w: 8, h: 4 },
    alerts: { w: 4, h: 4 },
    humidity: { w: 6, h: 4 },
    performance: { w: 6, h: 4 },
  };

  // Sample data for charts
  const temperatureData = [
    { time: '00:00', value: 22.5 },
    { time: '04:00', value: 21.8 },
    { time: '08:00', value: 24.2 },
    { time: '12:00', value: 26.8 },
    { time: '16:00', value: 25.4 },
    { time: '20:00', value: 23.1 },
  ];

  const energyData = [
    { time: '00:00', consumption: 120, production: 80 },
    { time: '04:00', consumption: 98, production: 45 },
    { time: '08:00', consumption: 180, production: 150 },
    { time: '12:00', consumption: 220, production: 280 },
    { time: '16:00', consumption: 195, production: 240 },
    { time: '20:00', consumption: 165, production: 120 },
  ];

  const deviceStatusData = [
    { name: 'Online', value: 85, color: '#52C41A' },
    { name: 'Offline', value: 12, color: '#F5222D' },
    { name: 'Warning', value: 3, color: '#FA8C16' }
  ];

  const humidityData = [
    { time: '00:00', value: 65 },
    { time: '04:00', value: 68 },
    { time: '08:00', value: 62 },
    { time: '12:00', value: 58 },
    { time: '16:00', value: 61 },
    { time: '20:00', value: 67 },
  ];

  const performanceData = [
    { time: '00:00', value: 82 },
    { time: '04:00', value: 78 },
    { time: '08:00', value: 85 },
    { time: '12:00', value: 92 },
    { time: '16:00', value: 88 },
    { time: '20:00', value: 85 },
  ];

  const alertsData = [
    { type: 'Temperature', device: 'Sensor-01', message: 'High temperature detected', time: '2 min ago', severity: 'high' },
    { type: 'Connectivity', device: 'Gateway-03', message: 'Connection timeout', time: '5 min ago', severity: 'medium' },
    { type: 'Battery', device: 'Sensor-15', message: 'Low battery warning', time: '10 min ago', severity: 'low' },
    { type: 'Data', device: 'Sensor-08', message: 'Data transmission error', time: '15 min ago', severity: 'medium' },
  ];

  const deleteWidget = (widgetId: string) => {
    setWidgets(widgets.filter(widget => widget.id !== widgetId));
    setLayout(layout.filter(item => item.i !== widgetId));
  };

  const addWidget = (type: string) => {
    // Lấy kích thước cố định cho widget type này
    const size = widgetSizes[type as keyof typeof widgetSizes] || { w: 4, h: 4 };
    
    const newId = Date.now().toString();
    const newWidget = {
      id: newId,
      type: type,
      title: getWidgetTitle(type),
    };
    
    // Tìm vị trí phù hợp cho widget mới
    const newLayoutItem = {
      i: newId,
      x: (widgets.length * 2) % (12 - size.w),
      y: Infinity, // puts it at the bottom
      w: size.w,
      h: size.h,
    };
    
    setWidgets([...widgets, newWidget]);
    setLayout([...layout, newLayoutItem]);
    setShowAddWidget(false);
  };

  const getWidgetTitle = (type: string): string => {
    const titles: { [key: string]: string } = {
      temperature: 'Temperature Chart',
      deviceStatus: 'Device Status',
      energy: 'Energy Chart',
      alerts: 'Alert Panel',
      humidity: 'Humidity Chart',
      performance: 'Performance Graph',
    };
    return titles[type] || 'Unknown Widget';
  };

  const onLayoutChange = (newLayout: Layout[]) => {
    if (isEditMode) {
      // Đảm bảo kích thước widget không thay đổi, chỉ vị trí thay đổi
      const correctedLayout = newLayout.map(item => {
        const widget = widgets.find(w => w.id === item.i);
        if (widget) {
          const originalSize = widgetSizes[widget.type as keyof typeof widgetSizes] || { w: 4, h: 4 };
          return {
            ...item,
            w: originalSize.w,
            h: originalSize.h,
          };
        }
        return item;
      });
      setLayout(correctedLayout);
    }
  };

  const renderWidget = (widget: { id: string; type: string; title: string }) => {
    const deleteButton = isEditMode ? (
      <button 
        className="delete-widget-btn"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          deleteWidget(widget.id);
        }}
        title="Delete Widget"
      >
        <X size={16} />
      </button>
    ) : null;

    switch (widget.type) {
      case 'temperature':
        return (
          <Widget key={widget.id} title={widget.title} actions={deleteButton}>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={temperatureData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#305FA0" 
                  fill="rgba(48, 95, 160, 0.1)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Widget>
        );

      case 'deviceStatus':
        return (
          <Widget key={widget.id} title={widget.title} actions={deleteButton}>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={deviceStatusData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {deviceStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Widget>
        );

      case 'energy':
        return (
          <Widget key={widget.id} title={widget.title} actions={deleteButton}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={energyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="consumption" fill="#FA8C16" name="Consumption" />
                <Bar dataKey="production" fill="#52C41A" name="Production" />
              </BarChart>
            </ResponsiveContainer>
          </Widget>
        );

      case 'alerts':
        return (
          <Widget key={widget.id} title={widget.title} actions={deleteButton}>
            <div className="alerts-list">
              {alertsData.map((alert, index) => (
                <div key={index} className={`alert-item ${alert.severity}`}>
                  <div className="alert-icon">
                    {alert.severity === 'high' && <AlertTriangle size={16} />}
                    {alert.severity === 'medium' && <Activity size={16} />}
                    {alert.severity === 'low' && <Clock size={16} />}
                  </div>
                  <div className="alert-content">
                    <div className="alert-header">
                      <span className="alert-type">{alert.type}</span>
                      <span className="alert-device">{alert.device}</span>
                    </div>
                    <div className="alert-message">{alert.message}</div>
                    <div className="alert-time">{alert.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </Widget>
        );

      case 'humidity':
        return (
          <Widget key={widget.id} title={widget.title} actions={deleteButton}>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={humidityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#52C41A" 
                  strokeWidth={2}
                  dot={{ fill: '#52C41A' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Widget>
        );

      case 'performance':
        return (
          <Widget key={widget.id} title={widget.title} actions={deleteButton}>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#FA8C16" 
                  fill="rgba(250, 140, 22, 0.1)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Widget>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`dashboard ${isEditMode ? 'edit-mode' : ''}`}>
      {/* Dashboard Header with Edit Controls */}
      <div className="dashboard-header">
        <div className="dashboard-header-left">
          <h2>Dashboard Overview</h2>
        </div>
        <div className="dashboard-header-right">
          <button 
            className={`edit-btn ${isEditMode ? 'active' : ''}`}
            onClick={() => setIsEditMode(!isEditMode)}
          >
            {isEditMode ? (
              <>
                <Save size={16} />
                Save Layout
              </>
            ) : (
              <>
                <Edit3 size={16} />
                Edit Dashboard
              </>
            )}
          </button>
          
          {isEditMode && (
            <button 
              className="add-widget-btn"
              onClick={() => setShowAddWidget(true)}
            >
              <Plus size={16} />
              Add Widget
            </button>
          )}
        </div>
      </div>

      {isEditMode && (
        <div className="edit-mode-banner">
          <span>🎨 Edit Mode Active - You can add or delete widgets</span>
        </div>
      )}

      {/* Key Metrics Row */}
      <div className="metrics-grid">
        <MetricCard
          title="Active Devices"
          value={127}
          change={5.2}
          icon={<Wifi size={24} />}
          color="primary"
        />
        <MetricCard
          title="Temperature"
          value={24.2}
          unit="°C"
          change={-1.3}
          icon={<Thermometer size={24} />}
          color="success"
        />
        <MetricCard
          title="Humidity"
          value={68}
          unit="%"
          change={2.1}
          icon={<Droplets size={24} />}
          color="primary"
        />
        <MetricCard
          title="Energy Usage"
          value={2.4}
          unit="kWh"
          change={-8.5}
          icon={<Zap size={24} />}
          color="warning"
        />
      </div>

      {/* Dynamic Widgets Grid với React Grid Layout */}
      <ReactGridLayout
        className="layout"
        layout={layout}
        onLayoutChange={onLayoutChange}
        cols={12}
        rowHeight={80}
        isDraggable={isEditMode}
        isResizable={false} // Tắt resize, chỉ cho phép drag
        margin={[16, 16]}
        containerPadding={[0, 0]}
        preventCollision={false} // Cho phép widgets xếp chồng nếu cần
        compactType="vertical" // Tự động compact theo chiều dọc
        useCSSTransforms={true}
        draggableHandle=".widget-header" // Chỉ cho phép drag từ header
      >
        {widgets.map(widget => (
          <div key={widget.id} className="grid-item">
            {renderWidget(widget)}
          </div>
        ))}
      </ReactGridLayout>

      {/* Add New Widget Button trong Edit Mode */}
      {isEditMode && (
        <div className="add-widget-section">
          <div 
            className="add-widget-placeholder" 
            onClick={() => setShowAddWidget(true)}
          >
            <div className="add-widget-content">
              <Plus size={32} />
              <span>Add New Widget</span>
            </div>
          </div>
        </div>
      )}

      {/* Add Widget Modal */}
      <AddWidgetModal
        isOpen={showAddWidget}
        onClose={() => setShowAddWidget(false)}
        onAddWidget={addWidget}
      />
    </div>
  );
};

export default Dashboard;