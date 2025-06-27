import React from 'react';
import { Button } from 'react-bootstrap';
import { FaFunnelDollar, FaPlus } from 'react-icons/fa';
import PropTypes from 'prop-types';

const EmptyFunnelState = ({ onCreateClick }) => {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <FaFunnelDollar />
      </div>
      <h3>No Funnels Found</h3>
      <p className="text-muted mb-4">
        You haven't created any funnels yet. Start by creating your first funnel to begin converting visitors into customers.
      </p>
      <Button 
        variant="primary" 
        size="lg" 
        onClick={onCreateClick}
        className="create-funnel-btn d-inline-flex align-items-center"
      >
        <FaPlus className="me-2" /> Create Your First Funnel
      </Button>
    </div>
  );
};

EmptyFunnelState.propTypes = {
  onCreateClick: PropTypes.func.isRequired
};

export default EmptyFunnelState;
