import React from 'react';
import { Card } from 'react-bootstrap';
import { 
  FaUsers, FaCheckCircle, FaPercentage, 
  FaDollarSign, FaClock, FaArrowUp, FaArrowDown 
} from 'react-icons/fa';
import './MetricCard.css';

const MetricCard = ({ title, value, change, icon }) => {
  // Determine icon component
  const getIcon = () => {
    switch (icon) {
      case 'users':
        return <FaUsers />;
      case 'check-circle':
        return <FaCheckCircle />;
      case 'percentage':
        return <FaPercentage />;
      case 'dollar-sign':
        return <FaDollarSign />;
      case 'clock':
        return <FaClock />;
      default:
        return <FaUsers />;
    }
  };
  
  // Format change value and determine if positive or negative
  const formatChange = () => {
    const isPositive = change > 0;
    const isNeutral = change === 0;
    
    return {
      value: isNeutral ? '0%' : `${Math.abs(change)}%`,
      className: isNeutral ? 'neutral' : (isPositive ? 'positive' : 'negative'),
      icon: isNeutral ? null : (isPositive ? <FaArrowUp /> : <FaArrowDown />)
    };
  };
  
  const changeData = formatChange();
  
  return (
    <Card className="metric-card">
      <Card.Body>
        <div className="metric-icon">
          {getIcon()}
        </div>
        <div className="metric-content">
          <h6 className="metric-title">{title}</h6>
          <div className="metric-value">{value}</div>
          <div className={`metric-change ${changeData.className}`}>
            {changeData.icon} {changeData.value}
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};

export default MetricCard;
