import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Badge, Pagination, Spinner, Modal, Form, Alert, Tabs, Tab } from 'react-bootstrap';
import { FaHistory, FaUndo, FaEye, FaTrash, FaCheck, FaExclamationTriangle, FaInfoCircle, FaCodeBranch, FaTag, FaExchangeAlt } from 'react-icons/fa';
import { format } from 'date-fns';
import contentVersionService from '../../services/content-version.service';
import VersionComparisonView from './VersionComparisonView';
import VersionDetailView from './VersionDetailView';

/**
 * Content Version History Component
 * 
 * Displays the version history of content and allows managing versions.
 */
const ContentVersionHistory = ({ contentType, contentId, onVersionRestore, refreshTrigger = 0 }) => {
  const [versions, setVersions] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [compareVersion, setCompareVersion] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [showVersionModal, setShowVersionModal] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createVersionData, setCreateVersionData] = useState({
    commitMessage: '',
    isMajorVersion: false,
    tags: ''
  });
  const [createNewVersionOnRestore, setCreateNewVersionOnRestore] = useState(true);
  const [filters, setFilters] = useState({
    isMajorVersion: undefined,
    isPublished: undefined,
    tags: [],
    sortAscending: false
  });

  // Load versions when component mounts or when refreshTrigger changes
  useEffect(() => {
    loadVersions();
  }, [contentType, contentId, pagination.page, refreshTrigger]);

  // Load versions with current pagination and filters
  const loadVersions = async () => {
    if (!contentId) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const result = await contentVersionService.getVersions(
        contentType,
        contentId,
        {
          page: pagination.page,
          limit: pagination.limit,
          ...filters
        }
      );
      
      setVersions(result.versions || []);
      setPagination(result.pagination || pagination);
      setLoading(false);
    } catch (err) {
      console.error('Error loading versions:', err);
      setError('Failed to load version history. Please try again.');
      setLoading(false);
    }
  };

  // Handle page change
  const handlePageChange = (page) => {
    setPagination({ ...pagination, page });
  };

  // Handle filter change
  const handleFilterChange = (newFilters) => {
    setFilters({ ...filters, ...newFilters });
    setPagination({ ...pagination, page: 1 }); // Reset to first page
    
    // Reload versions with new filters
    setTimeout(loadVersions, 0);
  };

  // Handle version creation
  const handleCreateVersion = async () => {
    try {
      setLoading(true);
      setError(null);
      
      await contentVersionService.createVersion(
        contentType,
        contentId,
        {
          commitMessage: createVersionData.commitMessage,
          isMajorVersion: createVersionData.isMajorVersion,
          tags: createVersionData.tags ? createVersionData.tags.split(',').map(tag => tag.trim()) : []
        }
      );
      
      setShowCreateModal(false);
      setCreateVersionData({
        commitMessage: '',
        isMajorVersion: false,
        tags: ''
      });
      
      // Reload versions
      loadVersions();
    } catch (err) {
      console.error('Error creating version:', err);
      setError('Failed to create version. Please try again.');
      setLoading(false);
    }
  };

  // Handle version restore
  const handleRestoreVersion = async () => {
    if (!selectedVersion) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const result = await contentVersionService.restoreVersion(
        selectedVersion._id,
        createNewVersionOnRestore
      );
      
      setShowRestoreModal(false);
      setSelectedVersion(null);
      
      // Reload versions
      loadVersions();
      
      // Notify parent component
      if (onVersionRestore) {
        onVersionRestore(result.content);
      }
    } catch (err) {
      console.error('Error restoring version:', err);
      setError('Failed to restore version. Please try again.');
      setLoading(false);
    }
  };

  // Handle version publish
  const handlePublishVersion = async (versionId) => {
    try {
      setLoading(true);
      setError(null);
      
      await contentVersionService.publishVersion(versionId);
      
      // Reload versions
      loadVersions();
    } catch (err) {
      console.error('Error publishing version:', err);
      setError('Failed to publish version. Please try again.');
      setLoading(false);
    }
  };

  // Handle version delete
  const handleDeleteVersion = async () => {
    if (!selectedVersion) return;
    
    try {
      setLoading(true);
      setError(null);
      
      await contentVersionService.deleteVersion(selectedVersion._id);
      
      setShowDeleteModal(false);
      setSelectedVersion(null);
      
      // Reload versions
      loadVersions();
    } catch (err) {
      console.error('Error deleting version:', err);
      setError('Failed to delete version. Please try again.');
      setLoading(false);
    }
  };

  // Handle version comparison
  const handleCompareVersions = async () => {
    if (!selectedVersion || !compareVersion) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const result = await contentVersionService.compareVersions(
        selectedVersion._id,
        compareVersion._id
      );
      
      setComparison(result.comparison);
      setShowCompareModal(true);
      setLoading(false);
    } catch (err) {
      console.error('Error comparing versions:', err);
      setError('Failed to compare versions. Please try again.');
      setLoading(false);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'MMM d, yyyy h:mm a');
  };

  // Get status badge
  const getStatusBadge = (version) => {
    if (version.isPublished) {
      return <Badge bg="success">Published</Badge>;
    }
    
    return version.isMajorVersion ? 
      <Badge bg="primary">Major</Badge> : 
      <Badge bg="secondary">Minor</Badge>;
  };

  // Render loading state
  if (loading && !versions.length) {
    return (
      <div className="text-center p-4">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading version history...</p>
      </div>
    );
  }

  return (
    <div className="content-version-history">
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          <FaExclamationTriangle className="me-2" />
          {error}
        </Alert>
      )}
      
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">
          <FaHistory className="me-2" />
          Version History
        </h5>
        
        <div>
          <Button 
            variant="primary" 
            size="sm" 
            onClick={() => setShowCreateModal(true)}
            disabled={loading}
            className="me-2"
          >
            <FaCodeBranch className="me-1" /> Create Version
          </Button>
          
          <Button 
            variant="outline-secondary" 
            size="sm" 
            onClick={loadVersions}
            disabled={loading}
          >
            <FaHistory className="me-1" /> Refresh
          </Button>
        </div>
      </div>
      
      <Card className="mb-3">
        <Card.Body>
          <div className="d-flex flex-wrap gap-3">
            <Form.Group className="mb-0">
              <Form.Select 
                size="sm"
                value={filters.isMajorVersion === undefined ? '' : filters.isMajorVersion.toString()}
                onChange={(e) => handleFilterChange({ 
                  isMajorVersion: e.target.value === '' ? undefined : e.target.value === 'true'
                })}
              >
                <option value="">All Versions</option>
                <option value="true">Major Versions</option>
                <option value="false">Minor Versions</option>
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-0">
              <Form.Select 
                size="sm"
                value={filters.isPublished === undefined ? '' : filters.isPublished.toString()}
                onChange={(e) => handleFilterChange({ 
                  isPublished: e.target.value === '' ? undefined : e.target.value === 'true'
                })}
              >
                <option value="">All Status</option>
                <option value="true">Published</option>
                <option value="false">Unpublished</option>
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-0">
              <Form.Select 
                size="sm"
                value={filters.sortAscending.toString()}
                onChange={(e) => handleFilterChange({ 
                  sortAscending: e.target.value === 'true'
                })}
              >
                <option value="false">Newest First</option>
                <option value="true">Oldest First</option>
              </Form.Select>
            </Form.Group>
          </div>
        </Card.Body>
      </Card>
      
      {versions.length === 0 ? (
        <div className="text-center p-4 bg-light rounded">
          <FaInfoCircle size={32} className="text-muted mb-3" />
          <h5>No Versions Found</h5>
          <p className="text-muted">
            No version history is available for this content.
            Create a version to start tracking changes.
          </p>
        </div>
      ) : (
        <>
          <Table responsive hover>
            <thead>
              <tr>
                <th>Version</th>
                <th>Status</th>
                <th>Created</th>
                <th>Created By</th>
                <th>Commit Message</th>
                <th>Tags</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {versions.map((version) => (
                <tr key={version._id}>
                  <td>v{version.versionNumber}</td>
                  <td>{getStatusBadge(version)}</td>
                  <td>{formatDate(version.createdAt)}</td>
                  <td>{version.createdBy?.name || 'Unknown'}</td>
                  <td>
                    <div className="text-truncate" style={{ maxWidth: '200px' }}>
                      {version.commitMessage || <span className="text-muted">No message</span>}
                    </div>
                  </td>
                  <td>
                    {version.tags && version.tags.length > 0 ? (
                      <div className="d-flex flex-wrap gap-1">
                        {version.tags.map((tag, index) => (
                          <Badge key={index} bg="info" className="text-truncate">
                            <FaTag className="me-1" size={10} /> {tag}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <span className="text-muted">No tags</span>
                    )}
                  </td>
                  <td>
                    <div className="d-flex gap-1">
                      <Button 
                        variant="outline-info" 
                        size="sm" 
                        onClick={() => {
                          setSelectedVersion(version);
                          setShowVersionModal(true);
                        }}
                        disabled={loading}
                        title="View Details"
                      >
                        <FaEye />
                      </Button>
                      
                      <Button 
                        variant="outline-primary" 
                        size="sm" 
                        onClick={() => {
                          setSelectedVersion(version);
                          setShowRestoreModal(true);
                        }}
                        disabled={loading || version.isPublished}
                        title="Restore to this Version"
                      >
                        <FaUndo />
                      </Button>
                      
                      {!version.isPublished && (
                        <Button 
                          variant="outline-success" 
                          size="sm" 
                          onClick={() => handlePublishVersion(version._id)}
                          disabled={loading}
                          title="Publish this Version"
                        >
                          <FaCheck />
                        </Button>
                      )}
                      
                      <Button 
                        variant="outline-danger" 
                        size="sm" 
                        onClick={() => {
                          setSelectedVersion(version);
                          setShowDeleteModal(true);
                        }}
                        disabled={loading || version.isPublished}
                        title="Delete Version"
                      >
                        <FaTrash />
                      </Button>
                      
                      <Button 
                        variant="outline-secondary" 
                        size="sm" 
                        onClick={() => {
                          if (compareVersion && compareVersion._id === version._id) {
                            setCompareVersion(null);
                          } else {
                            setCompareVersion(version);
                            if (selectedVersion && selectedVersion._id === version._id) {
                              setSelectedVersion(null);
                            }
                          }
                        }}
                        disabled={loading}
                        title="Select for Comparison"
                        className={compareVersion && compareVersion._id === version._id ? 'active' : ''}
                      >
                        <FaExchangeAlt />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          
          {pagination.pages > 1 && (
            <div className="d-flex justify-content-center mt-3">
              <Pagination>
                <Pagination.First 
                  onClick={() => handlePageChange(1)}
                  disabled={pagination.page === 1}
                />
                <Pagination.Prev 
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                />
                
                {Array.from({ length: pagination.pages }, (_, i) => i + 1)
                  .filter(page => {
                    const currentPage = pagination.page;
                    return page === 1 || 
                           page === pagination.pages || 
                           Math.abs(page - currentPage) <= 1;
                  })
                  .map((page, index, array) => {
                    if (index > 0 && array[index - 1] !== page - 1) {
                      return [
                        <Pagination.Ellipsis key={`ellipsis-${page}`} />,
                        <Pagination.Item 
                          key={page}
                          active={page === pagination.page}
                          onClick={() => handlePageChange(page)}
                        >
                          {page}
                        </Pagination.Item>
                      ];
                    }
                    return (
                      <Pagination.Item 
                        key={page}
                        active={page === pagination.page}
                        onClick={() => handlePageChange(page)}
                      >
                        {page}
                      </Pagination.Item>
                    );
                  })}
                
                <Pagination.Next 
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.pages}
                />
                <Pagination.Last 
                  onClick={() => handlePageChange(pagination.pages)}
                  disabled={pagination.page === pagination.pages}
                />
              </Pagination>
            </div>
          )}
          
          {selectedVersion && compareVersion && (
            <div className="mt-3 p-3 bg-light rounded">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="mb-0">Compare Versions</h6>
                <Button 
                  variant="primary" 
                  size="sm" 
                  onClick={handleCompareVersions}
                  disabled={loading}
                >
                  <FaExchangeAlt className="me-1" /> Compare
                </Button>
              </div>
              <div className="d-flex gap-3">
                <div>
                  <strong>From:</strong> v{compareVersion.versionNumber} ({formatDate(compareVersion.createdAt)})
                </div>
                <div>
                  <strong>To:</strong> v{selectedVersion.versionNumber} ({formatDate(selectedVersion.createdAt)})
                </div>
              </div>
            </div>
          )}
        </>
      )}
      
      {/* Version Details Modal */}
      <Modal show={showVersionModal} onHide={() => setShowVersionModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            Version Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedVersion && (
            <VersionDetailView version={selectedVersion} />
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowVersionModal(false)}>
            Close
          </Button>
          {selectedVersion && !selectedVersion.isPublished && (
            <Button 
              variant="primary" 
              onClick={() => {
                setShowVersionModal(false);
                setShowRestoreModal(true);
              }}
            >
              <FaUndo className="me-1" /> Restore to this Version
            </Button>
          )}
        </Modal.Footer>
      </Modal>
      
      {/* Version Comparison Modal */}
      <Modal show={showCompareModal} onHide={() => setShowCompareModal(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>
            Compare Versions
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {comparison && (
            <VersionComparisonView comparison={comparison} />
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCompareModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Restore Version Modal */}
      <Modal show={showRestoreModal} onHide={() => setShowRestoreModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Restore Version</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedVersion && (
            <>
              <p>
                Are you sure you want to restore to version {selectedVersion.versionNumber}?
                This will revert all content to the state it was in when this version was created.
              </p>
              
              <Form.Group className="mb-3">
                <Form.Check 
                  type="checkbox"
                  id="create-new-version-checkbox"
                  label="Create a new version after restore"
                  checked={createNewVersionOnRestore}
                  onChange={(e) => setCreateNewVersionOnRestore(e.target.checked)}
                />
                <Form.Text className="text-muted">
                  If checked, a new version will be created after restoring, preserving the current state in the version history.
                </Form.Text>
              </Form.Group>
              
              <Alert variant="warning">
                <FaExclamationTriangle className="me-2" />
                This action cannot be undone. Make sure you have saved any important changes.
              </Alert>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRestoreModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleRestoreVersion}
            disabled={loading}
          >
            {loading ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  className="me-2"
                />
                Restoring...
              </>
            ) : (
              <>
                <FaUndo className="me-1" /> Restore
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Delete Version Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Delete Version</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedVersion && (
            <>
              <p>
                Are you sure you want to delete version {selectedVersion.versionNumber}?
                This will permanently remove this version from the history.
              </p>
              
              <Alert variant="danger">
                <FaExclamationTriangle className="me-2" />
                This action cannot be undone. The version will be permanently deleted.
              </Alert>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={handleDeleteVersion}
            disabled={loading}
          >
            {loading ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  className="me-2"
                />
                Deleting...
              </>
            ) : (
              <>
                <FaTrash className="me-1" /> Delete
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Create Version Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Create Version</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Commit Message</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={createVersionData.commitMessage}
                onChange={(e) => setCreateVersionData({
                  ...createVersionData,
                  commitMessage: e.target.value
                })}
                placeholder="Describe the changes in this version..."
              />
              <Form.Text className="text-muted">
                A brief description of the changes in this version.
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Check 
                type="checkbox"
                id="major-version-checkbox"
                label="Major Version"
                checked={createVersionData.isMajorVersion}
                onChange={(e) => setCreateVersionData({
                  ...createVersionData,
                  isMajorVersion: e.target.checked
                })}
              />
              <Form.Text className="text-muted">
                Mark as a major version for significant changes.
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Tags</Form.Label>
              <Form.Control
                type="text"
                value={createVersionData.tags}
                onChange={(e) => setCreateVersionData({
                  ...createVersionData,
                  tags: e.target.value
                })}
                placeholder="tag1, tag2, tag3"
              />
              <Form.Text className="text-muted">
                Optional tags for categorizing this version (comma-separated).
              </Form.Text>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleCreateVersion}
            disabled={loading}
          >
            {loading ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  className="me-2"
                />
                Creating...
              </>
            ) : (
              <>
                <FaCodeBranch className="me-1" /> Create Version
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ContentVersionHistory;
