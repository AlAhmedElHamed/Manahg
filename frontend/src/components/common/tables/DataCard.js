import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import './DataCard.css';

/**
 * DataCard component for displaying data in a card format
 * @param {object} data - Data object to display
 * @param {array} fields - Array of field definitions
 * @param {node} header - Optional header content
 * @param {node} footer - Optional footer content
 * @param {function} onClick - Callback function when card is clicked
 * @param {boolean} hoverable - Whether the card should have hover effect
 * @param {boolean} selectable - Whether the card can be selected
 * @param {boolean} selected - Whether the card is selected
 * @param {string} className - Additional CSS class for the card
 */
const DataCard = ({
  data,
  fields,
  header,
  footer,
  onClick,
  hoverable = true,
  selectable = false,
  selected = false,
  className = ''
}) => {
  // Determine card classes
  const cardClasses = [
    'data-card',
    hoverable ? 'data-card-hoverable' : '',
    selectable ? 'data-card-selectable' : '',
    selected ? 'data-card-selected' : '',
    className
  ].filter(Boolean).join(' ');

  // Handle card click
  const handleClick = () => {
    if (onClick) {
      onClick(data);
    }
  };

  // Handle checkbox change
  const handleCheckboxChange = (e) => {
    e.stopPropagation();
    if (onClick) {
      onClick(data, !selected);
    }
  };

  return (
    <div className={cardClasses} onClick={handleClick}>
      {header && <div className="data-card-header">{header}</div>}
      
      {selectable && (
        <div className="data-card-select">
          <input
            type="checkbox"
            checked={selected}
            onChange={handleCheckboxChange}
            onClick={(e) => e.stopPropagation()}
            aria-label="Select card"
          />
        </div>
      )}
      
      <div className="data-card-content">
        {fields.map((field) => (
          <div key={field.key} className="data-card-field">
            <div className="data-card-field-label">{field.label}</div>
            <div className="data-card-field-value">
              {field.render ? field.render(data[field.key], data) : data[field.key]}
            </div>
          </div>
        ))}
      </div>
      
      {footer && <div className="data-card-footer">{footer}</div>}
    </div>
  );
};

DataCard.propTypes = {
  data: PropTypes.object.isRequired,
  fields: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.node.isRequired,
      render: PropTypes.func
    })
  ).isRequired,
  header: PropTypes.node,
  footer: PropTypes.node,
  onClick: PropTypes.func,
  hoverable: PropTypes.bool,
  selectable: PropTypes.bool,
  selected: PropTypes.bool,
  className: PropTypes.string
};

export default DataCard;
