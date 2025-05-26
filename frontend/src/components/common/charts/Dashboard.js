import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import './Dashboard.css';

/**
 * Dashboard component for data overview
 * 
 * @param {Object} props - Component props
 * @param {Array} props.widgets - Array of widget components to display
 * @param {string} props.layout - Dashboard layout (grid, flex)
 * @param {boolean} props.draggable - Whether widgets can be dragged and rearranged
 * @param {string} props.className - Additional CSS classes
 */
const Dashboard = ({
  widgets = [],
  layout = 'grid',
  draggable = false,
  className = '',
  ...rest
}) => {
  const dashboardClasses = [
    'dashboard',
    `dashboard-${layout}`,
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={dashboardClasses} {...rest}>
      {widgets.map((widget, index) => (
        <div key={index} className="dashboard-widget">
          {widget}
        </div>
      ))}
    </div>
  );
};

Dashboard.propTypes = {
  widgets: PropTypes.arrayOf(PropTypes.node).isRequired,
  layout: PropTypes.oneOf(['grid', 'flex']),
  draggable: PropTypes.bool,
  className: PropTypes.string
};

export default Dashboard;
