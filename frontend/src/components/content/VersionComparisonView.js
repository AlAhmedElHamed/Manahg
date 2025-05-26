import React from 'react';
import { Card, Table, Badge } from 'react-bootstrap';
import { FaExchangeAlt, FaPlus, FaMinus, FaEdit } from 'react-icons/fa';
import { format } from 'date-fns';

/**
 * Version Comparison View Component
 * 
 * Displays a comparison between two content versions.
 */
const VersionComparisonView = ({ comparison }) => {
  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'MMM d, yyyy h:mm a');
  };

  // Get change type badge
  const getChangeTypeBadge = (oldValue, newValue) => {
    if (oldValue === null) {
      return <Badge bg="success"><FaPlus className="me-1" /> Added</Badge>;
    } else if (newValue === null) {
      return <Badge bg="danger"><FaMinus className="me-1" /> Removed</Badge>;
    } else {
      return <Badge bg="warning"><FaEdit className="me-1" /> Modified</Badge>;
    }
  };

  // Format value for display
  const formatValue = (value) => {
    if (value === null || value === undefined) {
      return <span className="text-muted">null</span>;
    }
    
    if (typeof value === 'object') {
      return (
        <pre className="mb-0" style={{ maxHeight: '100px', overflow: 'auto' }}>
          {JSON.stringify(value, null, 2)}
        </pre>
      );
    }
    
    return String(value);
  };

  return (
    <div className="version-comparison-view">
      <Card className="mb-3">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">
              <FaExchangeAlt className="me-2" />
              Version Comparison
            </h5>
          </div>
          
          <div className="d-flex justify-content-between mb-3">
            <div className="p-3 bg-light rounded">
              <h6>From Version {comparison.version1.versionNumber}</h6>
              <div className="text-muted">
                Created: {formatDate(comparison.version1.createdAt)}
              </div>
              <div>
                {comparison.version1.commitMessage || <span className="text-muted">No commit message</span>}
              </div>
            </div>
            
            <div className="align-self-center">
              <FaExchangeAlt size={24} />
            </div>
            
            <div className="p-3 bg-light rounded">
              <h6>To Version {comparison.version2.versionNumber}</h6>
              <div className="text-muted">
                Created: {formatDate(comparison.version2.createdAt)}
              </div>
              <div>
                {comparison.version2.commitMessage || <span className="text-muted">No commit message</span>}
              </div>
            </div>
          </div>
        </Card.Body>
      </Card>
      
      <Card>
        <Card.Header>
          <h6 className="mb-0">Changes</h6>
        </Card.Header>
        <Card.Body className="p-0">
          {comparison.differences.length === 0 ? (
            <div className="p-3 text-center">
              <p className="mb-0">No differences found between these versions.</p>
            </div>
          ) : (
            <Table bordered className="mb-0">
              <thead>
                <tr>
                  <th style={{ width: '20%' }}>Field</th>
                  <th style={{ width: '10%' }}>Change Type</th>
                  <th style={{ width: '35%' }}>From</th>
                  <th style={{ width: '35%' }}>To</th>
                </tr>
              </thead>
              <tbody>
                {comparison.differences.map((diff, index) => (
                  <tr key={index}>
                    <td>
                      <code>{diff.field}</code>
                    </td>
                    <td>
                      {getChangeTypeBadge(diff.oldValue, diff.newValue)}
                    </td>
                    <td className="bg-light">
                      {formatValue(diff.oldValue)}
                    </td>
                    <td className="bg-light">
                      {formatValue(diff.newValue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </div>
  );
};

export default VersionComparisonView;
