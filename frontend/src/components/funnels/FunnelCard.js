import React from 'react';
import { Card, Badge, Button, Dropdown } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaEllipsisV, FaEdit, FaEye, FaCopy, FaTrash, FaChartLine } from 'react-icons/fa';
import PropTypes from 'prop-types';

const FunnelCard = ({ funnel, onDelete, onDuplicate }) => {
  // Get status badge variant
  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'draft':
        return 'warning';
      case 'archived':
        return 'secondary';
      default:
        return 'primary';
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  // Get funnel type icon
  const getFunnelTypeIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'sales':
        return '💰';
      case 'lead':
        return '📋';
      case 'webinar':
        return '🎥';
      case 'product launch':
        return '🚀';
      case 'membership':
        return '🔑';
      default:
        return '📊';
    }
  };

  return (
    <Card className="funnel-card h-100">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start mb-2">
          <div>
            <span className="funnel-type-icon me-2">{getFunnelTypeIcon(funnel.type)}</span>
            <Badge bg={getStatusBadgeVariant(funnel.status)} className="text-uppercase">
              {funnel.status}
            </Badge>
          </div>
          <Dropdown align="end">
            <Dropdown.Toggle variant="light" size="sm" className="btn-icon p-0 bg-transparent border-0">
              <FaEllipsisV />
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item as={Link} to={`/funnels/${funnel.id}`}>
                <FaEdit className="me-2" /> Edit
              </Dropdown.Item>
              <Dropdown.Item as={Link} to={`/funnels/${funnel.id}/preview`}>
                <FaEye className="me-2" /> Preview
              </Dropdown.Item>
              <Dropdown.Item as={Link} to={`/funnels/${funnel.id}/analytics`}>
                <FaChartLine className="me-2" /> Analytics
              </Dropdown.Item>
              <Dropdown.Item onClick={() => onDuplicate(funnel.id)}>
                <FaCopy className="me-2" /> Duplicate
              </Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Item className="text-danger" onClick={() => onDelete(funnel.id)}>
                <FaTrash className="me-2" /> Delete
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
        
        <Link to={`/funnels/${funnel.id}`} className="text-decoration-none">
          <Card.Title className="mb-1 funnel-title">{funnel.name}</Card.Title>
        </Link>
        
        <p className="text-muted small mb-3 funnel-description">{funnel.description}</p>
        
        <div className="funnel-meta mb-3">
          <div className="d-flex justify-content-between text-muted small mb-1">
            <span>Type: <strong>{funnel.type}</strong></span>
            <span>Pages: <strong>{funnel.pages}</strong></span>
          </div>
          <div className="d-flex justify-content-between text-muted small">
            <span>Created: <strong>{formatDate(funnel.createdAt)}</strong></span>
            <span>Updated: <strong>{formatDate(funnel.updatedAt)}</strong></span>
          </div>
        </div>
        
        <div className="funnel-stats">
          <div className="row g-2 text-center">
            <div className="col-4">
              <div className="stat-card p-2 rounded bg-light">
                <div className="stat-value">{funnel.visits.toLocaleString()}</div>
                <div className="stat-label small text-muted">Visits</div>
              </div>
            </div>
            <div className="col-4">
              <div className="stat-card p-2 rounded bg-light">
                <div className="stat-value">{funnel.conversionRate}%</div>
                <div className="stat-label small text-muted">Conv. Rate</div>
              </div>
            </div>
            <div className="col-4">
              <div className="stat-card p-2 rounded bg-light">
                <div className="stat-value">{funnel.revenue}</div>
                <div className="stat-label small text-muted">Revenue</div>
              </div>
            </div>
          </div>
        </div>
      </Card.Body>
      
      <Card.Footer className="bg-white border-top-0 pt-0">
        <div className="d-flex justify-content-between">
          <Button 
            as={Link} 
            to={`/funnels/${funnel.id}`} 
            variant="outline-primary" 
            size="sm"
            className="w-100 me-2"
          >
            <FaEdit className="me-1" /> Edit
          </Button>
          <Button 
            as={Link} 
            to={`/funnels/${funnel.id}/preview`} 
            variant="outline-secondary" 
            size="sm"
            className="w-100"
          >
            <FaEye className="me-1" /> Preview
          </Button>
        </div>
      </Card.Footer>
    </Card>
  );
};

FunnelCard.propTypes = {
  funnel: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    description: PropTypes.string,
    status: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    pages: PropTypes.number.isRequired,
    visits: PropTypes.number.isRequired,
    conversions: PropTypes.number.isRequired,
    conversionRate: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    revenue: PropTypes.string.isRequired,
    createdAt: PropTypes.string.isRequired,
    updatedAt: PropTypes.string.isRequired
  }).isRequired,
  onDelete: PropTypes.func.isRequired,
  onDuplicate: PropTypes.func.isRequired
};

export default FunnelCard;
