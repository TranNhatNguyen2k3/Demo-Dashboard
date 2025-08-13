import React from 'react';
import './MetricCard.css';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  change?: number;
  icon?: React.ReactNode;
  color?: 'primary' | 'success' | 'warning' | 'danger';
}

const MetricCard: React.FC<MetricCardProps> = ({ 
  title, 
  value, 
  unit, 
  change, 
  icon, 
  color = 'primary' 
}) => {
  const isPositiveChange = change !== undefined && change > 0;
  const isNegativeChange = change !== undefined && change < 0;

  return (
    <div className={`metric-card ${color}`}>
      <div className="metric-header">
        <div className="metric-icon">
          {icon}
        </div>
        <div className="metric-info">
          <div className="metric-title">{title}</div>
          <div className="metric-value">
            {value}
            {unit && <span className="metric-unit">{unit}</span>}
          </div>
        </div>
      </div>
      
      {change !== undefined && (
        <div className={`metric-change ${isPositiveChange ? 'positive' : isNegativeChange ? 'negative' : 'neutral'}`}>
          {isPositiveChange && <TrendingUp size={16} />}
          {isNegativeChange && <TrendingDown size={16} />}
          <span>{Math.abs(change)}%</span>
        </div>
      )}
    </div>
  );
};

export default MetricCard;
