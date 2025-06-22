import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Table, Badge, Alert, Modal, Tabs, Tab, ProgressBar, Dropdown, ListGroup } from 'react-bootstrap';
import { FaDownload, FaUpload, FaSync, FaTrash, FaEye, FaEdit, FaPlus, FaCloud, FaCloudDownloadAlt, FaHdd, FaWifi, FaCheck, FaTimes, FaSpinner, FaFolder, FaFile, FaVideo, FaImage, FaFilePdf, FaFileAlt, FaSearch, FaFilter, FaSort } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import './OfflineContentTool.css';

const OfflineContentTool = () => {
  const { t } = useTranslation();
  const [offlineContent, setOfflineContent] = useState([]);
  const [downloadQueue, setDownloadQueue] = useState([]);
  const [syncStatus, setSyncStatus] = useState('online');
  const [storageInfo, setStorageInfo] = useState({ used: 0, available: 0, total: 0 });
  const [selectedContent, setSelectedContent] = useState([]);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [activeTab, setActiveTab] = useState('available');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Mock data
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setOfflineContent([
        {
          id: 1,
          name: 'React Fundamentals - Module 1',
          type: 'video',
          size: '245 MB',
          sizeBytes: 245 * 1024 * 1024,
          duration: '2h 15m',
          downloadDate: '2024-02-10',
          lastAccessed: '2024-02-12',
          status: 'downloaded',
          course: 'React Fundamentals',
          module: 'Introduction to React',
          quality: 'HD',
          thumbnail: '/api/thumbnails/react-module-1.jpg',
          progress: 100,
          expiryDate: '2024-03-10'
        },
        {
          id: 2,
          name: 'JavaScript ES6+ Features',
          type: 'document',
          size: '12 MB',
          sizeBytes: 12 * 1024 * 1024,
          downloadDate: '2024-02-08',
          lastAccessed: '2024-02-11',
          status: 'downloaded',
          course: 'Advanced JavaScript',
          module: 'Modern JavaScript',
          pages: 45,
          format: 'PDF',
          progress: 100,
          expiryDate: '2024-03-08'
        },
        {
          id: 3,
          name: 'Node.js Backend Development - Part 1',
          type: 'video',
          size: '380 MB',
          sizeBytes: 380 * 1024 * 1024,
          duration: '3h 20m',
          downloadDate: null,
          lastAccessed: null,
          status: 'available',
          course: 'Node.js Backend Development',
          module: 'Getting Started with Node.js',
          quality: 'HD',
          thumbnail: '/api/thumbnails/nodejs-part-1.jpg',
          progress: 0,
          expiryDate: null
        },
        {
          id: 4,
          name: 'Database Design Principles',
          type: 'document',
          size: '8 MB',
          sizeBytes: 8 * 1024 * 1024,
          downloadDate: '2024-02-09',
          lastAccessed: '2024-02-09',
          status: 'downloading',
          course: 'Database Management',
          module: 'Database Design',
          pages: 32,
          format: 'PDF',
          progress: 65,
          expiryDate: null
        },
        {
          id: 5,
          name: 'CSS Grid and Flexbox Tutorial',
          type: 'video',
          size: '156 MB',
          sizeBytes: 156 * 1024 * 1024,
          duration: '1h 45m',
          downloadDate: null,
          lastAccessed: null,
          status: 'failed',
          course: 'CSS Mastery',
          module: 'Advanced CSS Layouts',
          quality: 'HD',
          thumbnail: '/api/thumbnails/css-grid.jpg',
          progress: 0,
          expiryDate: null,
          error: 'Network timeout'
        }
      ]);

      setDownloadQueue([
        {
          id: 6,
          name: 'Python Data Structures',
          type: 'video',
          size: '290 MB',
          progress: 45,
          speed: '2.3 MB/s',
          eta: '3m 15s',
          status: 'downloading'
        },
        {
          id: 7,
          name: 'Machine Learning Basics',
          type: 'document',
          size: '15 MB',
          progress: 0,
          speed: null,
          eta: 'Queued',
          status: 'queued'
        }
      ]);

      setStorageInfo({
        used: 1.2,
        available: 3.8,
        total: 5.0
      });
    }, 1000);

    // Listen for online/offline events
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const filteredContent = offlineContent.filter(content => {
    const matchesSearch = content.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         content.course.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || content.type === filterType;
    const matchesTab = activeTab === 'available' ? true : 
                      activeTab === 'downloaded' ? content.status === 'downloaded' :
                      activeTab === 'downloading' ? content.status === 'downloading' :
                      activeTab === 'failed' ? content.status === 'failed' : true;
    return matchesSearch && matchesFilter && matchesTab;
  }).sort((a, b) => {
    const aValue = sortBy === 'size' ? a.sizeBytes : a[sortBy];
    const bValue = sortBy === 'size' ? b.sizeBytes : b[sortBy];
    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const handleDownload = (contentId) => {
    setLoading(true);
    // Simulate download start
    setTimeout(() => {
      setOfflineContent(prev => prev.map(content => 
        content.id === contentId 
          ? { ...content, status: 'downloading', progress: 0 }
          : content
      ));
      setLoading(false);
    }, 1000);
  };

  const handleBulkDownload = () => {
    if (selectedContent.length === 0) return;
    
    setLoading(true);
    setTimeout(() => {
      setOfflineContent(prev => prev.map(content => 
        selectedContent.includes(content.id)
          ? { ...content, status: 'downloading', progress: 0 }
          : content
      ));
      setSelectedContent([]);
      setShowDownloadModal(false);
      setLoading(false);
    }, 1500);
  };

  const handleDelete = (contentId) => {
    if (window.confirm('Are you sure you want to delete this offline content?')) {
      setOfflineContent(prev => prev.map(content => 
        content.id === contentId 
          ? { ...content, status: 'available', downloadDate: null, progress: 0 }
          : content
      ));
    }
  };

  const handleSync = () => {
    setLoading(true);
    setSyncStatus('syncing');
    
    setTimeout(() => {
      // Simulate sync completion
      setOfflineContent(prev => prev.map(content => ({
        ...content,
        lastAccessed: content.status === 'downloaded' ? new Date().toISOString().split('T')[0] : content.lastAccessed
      })));
      setSyncStatus('online');
      setShowSyncModal(false);
      setLoading(false);
    }, 3000);
  };

  const getStatusBadge = (status) => {
    const variants = {
      downloaded: 'success',
      downloading: 'primary',
      available: 'secondary',
      failed: 'danger',
      queued: 'warning'
    };
    return <Badge bg={variants[status]}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'video': return <FaVideo className="text-primary" />;
      case 'document': return <FaFilePdf className="text-danger" />;
      case 'image': return <FaImage className="text-success" />;
      default: return <FaFile className="text-secondary" />;
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const calculateStoragePercentage = () => {
    return Math.round((storageInfo.used / storageInfo.total) * 100);
  };

  return (
    <div className="offline-content-tool">
      <Container fluid>
        <div className="page-header">
          <Row className="align-items-center">
            <Col>
              <h2>
                {isOnline ? <FaWifi className="me-2 text-success" /> : <FaTimes className="me-2 text-danger" />}
                Offline Content Manager
              </h2>
              <p className="text-muted">
                Download and manage content for offline access
                {!isOnline && <span className="text-warning ms-2">(Currently Offline)</span>}
              </p>
            </Col>
            <Col xs="auto">
              <Button 
                variant="primary" 
                onClick={() => setShowDownloadModal(true)}
                disabled={!isOnline || selectedContent.length === 0}
                className="me-2"
              >
                <FaDownload className="me-2" />Bulk Download
              </Button>
              <Button 
                variant="outline-secondary"
                onClick={() => setShowSyncModal(true)}
                disabled={!isOnline}
              >
                <FaSync className="me-2" />Sync
              </Button>
            </Col>
          </Row>
        </div>

        {/* Storage Info */}
        <Row className="mb-4">
          <Col md={8}>
            <Card>
              <Card.Body>
                <Row>
                  <Col md={3}>
                    <div className="storage-stat">
                      <FaHdd className="storage-icon" />
                      <div>
                        <h5>{storageInfo.used} GB</h5>
                        <small className="text-muted">Used</small>
                      </div>
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="storage-stat">
                      <FaCloud className="storage-icon" />
                      <div>
                        <h5>{storageInfo.available} GB</h5>
                        <small className="text-muted">Available</small>
                      </div>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="storage-progress">
                      <div className="d-flex justify-content-between mb-2">
                        <span>Storage Usage</span>
                        <span>{calculateStoragePercentage()}%</span>
                      </div>
                      <ProgressBar 
                        now={calculateStoragePercentage()} 
                        variant={calculateStoragePercentage() > 80 ? 'danger' : calculateStoragePercentage() > 60 ? 'warning' : 'success'}
                      />
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card>
              <Card.Body>
                <h6>Download Queue</h6>
                {downloadQueue.length === 0 ? (
                  <p className="text-muted mb-0">No active downloads</p>
                ) : (
                  <ListGroup variant="flush">
                    {downloadQueue.slice(0, 2).map(item => (
                      <ListGroup.Item key={item.id} className="px-0">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <small className="fw-bold">{item.name}</small>
                            <br />
                            <small className="text-muted">{item.speed || item.eta}</small>
                          </div>
                          <div className="text-end">
                            <small>{item.progress}%</small>
                            <ProgressBar now={item.progress} style={{ width: '60px', height: '4px' }} />
                          </div>
                        </div>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Tabs activeKey={activeTab} onSelect={setActiveTab} className="mb-4">
          <Tab eventKey="available" title="Available Content">
            <Card>
              <Card.Header>
                <Row className="align-items-center">
                  <Col md={4}>
                    <Form.Control
                      type="text"
                      placeholder="Search content..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </Col>
                  <Col md={2}>
                    <Form.Select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                    >
                      <option value="all">All Types</option>
                      <option value="video">Videos</option>
                      <option value="document">Documents</option>
                      <option value="image">Images</option>
                    </Form.Select>
                  </Col>
                  <Col md={2}>
                    <Form.Select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="name">Name</option>
                      <option value="size">Size</option>
                      <option value="downloadDate">Download Date</option>
                      <option value="course">Course</option>
                    </Form.Select>
                  </Col>
                  <Col md={2}>
                    <Form.Select
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value)}
                    >
                      <option value="asc">Ascending</option>
                      <option value="desc">Descending</option>
                    </Form.Select>
                  </Col>
                  <Col md={2}>
                    <Form.Check
                      type="checkbox"
                      label="Select All"
                      checked={selectedContent.length === filteredContent.length && filteredContent.length > 0}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedContent(filteredContent.map(c => c.id));
                        } else {
                          setSelectedContent([]);
                        }
                      }}
                    />
                  </Col>
                </Row>
              </Card.Header>
              <Card.Body className="p-0">
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th width="50">Select</th>
                      <th>Content</th>
                      <th>Type</th>
                      <th>Size</th>
                      <th>Course</th>
                      <th>Status</th>
                      <th>Progress</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredContent.map((content) => (
                      <tr key={content.id}>
                        <td>
                          <Form.Check
                            type="checkbox"
                            checked={selectedContent.includes(content.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedContent([...selectedContent, content.id]);
                              } else {
                                setSelectedContent(selectedContent.filter(id => id !== content.id));
                              }
                            }}
                          />
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            {getTypeIcon(content.type)}
                            <div className="ms-2">
                              <strong>{content.name}</strong>
                              <br />
                              <small className="text-muted">{content.module}</small>
                              {content.duration && (
                                <><br /><small className="text-info">{content.duration}</small></>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          <Badge bg="outline-primary">{content.type}</Badge>
                          {content.quality && (
                            <><br /><small className="text-muted">{content.quality}</small></>
                          )}
                        </td>
                        <td>{content.size}</td>
                        <td>{content.course}</td>
                        <td>
                          {getStatusBadge(content.status)}
                          {content.error && (
                            <><br /><small className="text-danger">{content.error}</small></>
                          )}
                        </td>
                        <td>
                          {content.status === 'downloading' ? (
                            <div>
                              <ProgressBar now={content.progress} style={{ height: '8px' }} />
                              <small>{content.progress}%</small>
                            </div>
                          ) : content.status === 'downloaded' ? (
                            <div>
                              <FaCheck className="text-success" />
                              <br /><small className="text-muted">Downloaded {formatDate(content.downloadDate)}</small>
                            </div>
                          ) : (
                            <span className="text-muted">-</span>
                          )}
                        </td>
                        <td>
                          <Dropdown>
                            <Dropdown.Toggle variant="outline-secondary" size="sm">
                              Actions
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                              {content.status === 'available' && (
                                <Dropdown.Item 
                                  onClick={() => handleDownload(content.id)}
                                  disabled={!isOnline}
                                >
                                  <FaDownload className="me-2" />Download
                                </Dropdown.Item>
                              )}
                              {content.status === 'downloaded' && (
                                <>
                                  <Dropdown.Item onClick={() => {}}>
                                    <FaEye className="me-2" />View
                                  </Dropdown.Item>
                                  <Dropdown.Item 
                                    onClick={() => handleDelete(content.id)}
                                    className="text-danger"
                                  >
                                    <FaTrash className="me-2" />Delete
                                  </Dropdown.Item>
                                </>
                              )}
                              {content.status === 'failed' && (
                                <Dropdown.Item 
                                  onClick={() => handleDownload(content.id)}
                                  disabled={!isOnline}
                                >
                                  <FaSync className="me-2" />Retry
                                </Dropdown.Item>
                              )}
                            </Dropdown.Menu>
                          </Dropdown>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                {filteredContent.length === 0 && (
                  <div className="text-center py-4">
                    <p className="text-muted">No content found</p>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Tab>

          <Tab eventKey="downloaded" title="Downloaded">
            <Alert variant="info">
              <FaCloudDownloadAlt className="me-2" />
              You have {offlineContent.filter(c => c.status === 'downloaded').length} items downloaded for offline access.
            </Alert>
            {/* Content table will be filtered by downloaded status */}
          </Tab>

          <Tab eventKey="downloading" title="Downloading">
            <Alert variant="primary">
              <FaSpinner className="me-2" />
              {offlineContent.filter(c => c.status === 'downloading').length} items currently downloading.
            </Alert>
            {/* Content table will be filtered by downloading status */}
          </Tab>

          <Tab eventKey="failed" title="Failed">
            <Alert variant="danger">
              <FaTimes className="me-2" />
              {offlineContent.filter(c => c.status === 'failed').length} downloads failed. Check your connection and retry.
            </Alert>
            {/* Content table will be filtered by failed status */}
          </Tab>
        </Tabs>
      </Container>

      {/* Bulk Download Modal */}
      <Modal show={showDownloadModal} onHide={() => setShowDownloadModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Bulk Download</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>You have selected {selectedContent.length} items for download.</p>
          <Alert variant="info">
            <strong>Estimated download size:</strong> {formatBytes(
              selectedContent.reduce((total, id) => {
                const content = offlineContent.find(c => c.id === id);
                return total + (content ? content.sizeBytes : 0);
              }, 0)
            )}
          </Alert>
          <p>Downloads will start immediately and continue in the background.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDownloadModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleBulkDownload}
            disabled={loading}
          >
            {loading ? <FaSpinner className="me-2" /> : <FaDownload className="me-2" />}
            {loading ? 'Starting...' : 'Start Download'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Sync Modal */}
      <Modal show={showSyncModal} onHide={() => setShowSyncModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Sync Offline Content</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>This will check for updates to your downloaded content and sync any changes.</p>
          <Alert variant="warning">
            <strong>Note:</strong> This may use significant bandwidth if there are many updates.
          </Alert>
          {syncStatus === 'syncing' && (
            <div className="text-center">
              <FaSpinner className="fa-spin me-2" />
              Syncing content...
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowSyncModal(false)} disabled={syncStatus === 'syncing'}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSync}
            disabled={loading || syncStatus === 'syncing'}
          >
            {syncStatus === 'syncing' ? <FaSpinner className="me-2" /> : <FaSync className="me-2" />}
            {syncStatus === 'syncing' ? 'Syncing...' : 'Start Sync'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default OfflineContentTool;