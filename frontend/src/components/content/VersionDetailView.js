import React from 'react';
import { Card, Badge, Table } from 'react-bootstrap';
import { FaTag, FaCheck, FaCodeBranch } from 'react-icons/fa';
import { format } from 'date-fns';

/**
 * Version Detail View Component
 * 
 * Displays detailed information about a content version.
 */
const VersionDetailView = ({ version }) => {
  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'MMM d, yyyy h:mm a');
  };

  // Get content type label
  const getContentTypeLabel = (type) => {
    switch (type) {
      case 'course':
        return 'Course';
      case 'module':
        return 'Module';
      case 'lesson':
        return 'Lesson';
      case 'quiz':
        return 'Quiz';
      default:
        return type;
    }
  };

  return (
    <div className="version-detail-view">
      <Card className="mb-3">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-start mb-3">
            <div>
              <h5 className="mb-1">
                Version {version.versionNumber}
                {version.isMajorVersion && (
                  <Badge bg="primary" className="ms-2">Major</Badge>
                )}
                {version.isPublished && (
                  <Badge bg="success" className="ms-2">Published</Badge>
                )}
              </h5>
              <div className="text-muted">
                {getContentTypeLabel(version.contentType)} Version
              </div>
            </div>
            <div className="text-end">
              <div>Created: {formatDate(version.createdAt)}</div>
              {version.isPublished && (
                <div>Published: {formatDate(version.publishedAt)}</div>
              )}
            </div>
          </div>
          
          <Table bordered>
            <tbody>
              <tr>
                <th style={{ width: '150px' }}>Created By</th>
                <td>{version.createdBy?.name || 'Unknown'}</td>
              </tr>
              <tr>
                <th>Commit Message</th>
                <td>{version.commitMessage || <span className="text-muted">No message</span>}</td>
              </tr>
              <tr>
                <th>Tags</th>
                <td>
                  {version.tags && version.tags.length > 0 ? (
                    <div className="d-flex flex-wrap gap-1">
                      {version.tags.map((tag, index) => (
                        <Badge key={index} bg="info">
                          <FaTag className="me-1" size={10} /> {tag}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <span className="text-muted">No tags</span>
                  )}
                </td>
              </tr>
            </tbody>
          </Table>
        </Card.Body>
      </Card>
      
      {version.changes && version.changes.length > 0 && (
        <Card className="mb-3">
          <Card.Header>
            <h6 className="mb-0">
              <FaCodeBranch className="me-2" />
              Changes in this Version
            </h6>
          </Card.Header>
          <Card.Body className="p-0">
            <Table bordered className="mb-0">
              <thead>
                <tr>
                  <th>Field</th>
                  <th>Old Value</th>
                  <th>New Value</th>
                </tr>
              </thead>
              <tbody>
                {version.changes.map((change, index) => (
                  <tr key={index}>
                    <td>{change.field}</td>
                    <td>
                      {change.oldValue !== null ? (
                        typeof change.oldValue === 'object' ? (
                          <pre className="mb-0" style={{ maxHeight: '100px', overflow: 'auto' }}>
                            {JSON.stringify(change.oldValue, null, 2)}
                          </pre>
                        ) : (
                          String(change.oldValue)
                        )
                      ) : (
                        <span className="text-muted">null</span>
                      )}
                    </td>
                    <td>
                      {change.newValue !== null ? (
                        typeof change.newValue === 'object' ? (
                          <pre className="mb-0" style={{ maxHeight: '100px', overflow: 'auto' }}>
                            {JSON.stringify(change.newValue, null, 2)}
                          </pre>
                        ) : (
                          String(change.newValue)
                        )
                      ) : (
                        <span className="text-muted">null</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}
      
      <Card>
        <Card.Header>
          <h6 className="mb-0">
            <FaCheck className="me-2" />
            Content Snapshot
          </h6>
        </Card.Header>
        <Card.Body>
          <pre style={{ maxHeight: '400px', overflow: 'auto' }}>
            {JSON.stringify(version.contentSnapshot, null, 2)}
          </pre>
        </Card.Body>
      </Card>
    </div>
  );
};

export default VersionDetailView;
