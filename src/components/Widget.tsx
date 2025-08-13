import React from 'react';
import './Widget.css';

interface WidgetProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  actions?: React.ReactNode;
}

const Widget: React.FC<WidgetProps> = ({ title, children, className = '', actions }) => {
  return (
    <div className={`widget ${className}`}>
      <div className="widget-header">
        <h3 className="widget-title">{title}</h3>
        {actions && <div className="widget-actions">{actions}</div>}
      </div>
      <div className="widget-content">
        {children}
      </div>
    </div>
  );
};

export default Widget;
