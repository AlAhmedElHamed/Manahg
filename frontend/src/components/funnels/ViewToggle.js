import React from 'react';
import { ButtonGroup, Button } from 'react-bootstrap';
import { FaThLarge, FaList } from 'react-icons/fa';
import PropTypes from 'prop-types';

const ViewToggle = ({ currentView, onViewChange }) => {
  return (
    <ButtonGroup className="view-toggle">
      <Button
        variant={currentView === 'grid' ? 'primary' : 'outline-secondary'}
        onClick={() => onViewChange('grid')}
        className="d-flex align-items-center"
        aria-label="Grid view"
      >
        <FaThLarge className="me-2" /> Grid
      </Button>
      <Button
        variant={currentView === 'list' ? 'primary' : 'outline-secondary'}
        onClick={() => onViewChange('list')}
        className="d-flex align-items-center"
        aria-label="List view"
      >
        <FaList className="me-2" /> List
      </Button>
    </ButtonGroup>
  );
};

ViewToggle.propTypes = {
  currentView: PropTypes.oneOf(['grid', 'list']).isRequired,
  onViewChange: PropTypes.func.isRequired
};

export default ViewToggle;
