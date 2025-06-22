import React, { useState, useEffect, useRef } from 'react';
import { Container, Row, Col, Card, Button, Form, Table, Badge, Alert, Modal, Tabs, Tab, ProgressBar, Dropdown, ListGroup, Accordion } from 'react-bootstrap';
import { FaUpload, FaDownload, FaFileImport, FaFileExport, FaFile, FaFolder, FaTrash, FaEye, FaEdit, FaPlus, FaCloud, FaHdd, FaCheck, FaTimes, FaSpinner, FaCopy, FaArchive, FaUndo, FaRedo, FaHistory, FaSearch, FaFilter, FaSort, FaFileAlt, FaFilePdf, FaFileWord, FaFileExcel, FaFilePowerpoint, FaFileImage, FaFileVideo, FaFileAudio, FaFileCode } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import './ContentImportExportTool.css';

const ContentImportExportTool = () => {
  const { t } = useTranslation();
  const fileInputRef = useRef(null);
  const [importHistory, setImportHistory] = useState([]);
  const [exportHistory, setExportHistory] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState({});
  const [exportProgress, setExportProgress] = useState({});
  const [showImportModal, setShowImportModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewContent, setPreviewContent] = useState(null);
  const [activeTab, setActiveTab] = useState('import');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [loading, setLoading] = useState(false);
  const [importSettings, setImportSettings] = useState({
    overwriteExisting: false,
    preserveStructure: true,
    validateContent: true,
    createBackup: true,
    notifyUsers: false
  });
  const [exportSettings, setExportSettings] = useState({
    includeMetadata: true,
    compressFiles: true,
    includeMedia: true,
    exportFormat: 'zip',
    includeUserData: false
  });

  // Mock data
  useEffect(() => {
    setTimeout(() => {
      setImportHistory([
        {
          id: 1,
          fileName: 'course-materials-2024.zip',
          fileSize: '245 MB',
          fileSizeBytes: 245 * 1024 * 1024,
          fileType: 'archive',
          importDate: '2024-02-12T10:30:00Z',
          status: 'completed',
          itemsImported: 156,
          itemsFailed: 2,
          duration: '5m 23s',
          importedBy: 'John Doe',
          course: 'React Fundamentals',
          category: 'Course Materials',
          errors: ['Invalid video format: lecture-5.avi', 'Missing metadata: assignment-3.pdf']
        },
        {
          id: 2,
          fileName: 'student-assignments.xlsx',
          fileSize: '12 MB',
          fileSizeBytes: 12 * 1024 * 1024,
          fileType: 'spreadsheet',
          importDate: '2024-02-11T14:15:00Z',
          status: 'completed',
          itemsImported: 89,
          itemsFailed: 0,
          duration: '1m 45s',
          importedBy: 'Jane Smith',
          course: 'Data Analysis',
          category: 'Assignments'
        },
        {
          id: 3,
          fileName: 'multimedia-content.zip',
          fileSize: '1.2 GB',
          fileSizeBytes: 1.2 * 1024 * 1024 * 1024,
          fileType: 'archive',
          importDate: '2024-02-10T09:00:00Z',
          status: 'processing',
          itemsImported: 45,
          itemsFailed: 1,
          duration: null,
          importedBy: 'Mike Johnson',
          course: 'Digital Media',
          category: 'Media Files',
          progress: 67
        },
        {
          id: 4,
          fileName: 'quiz-questions.json',
          fileSize: '2.5 MB',
          fileSizeBytes: 2.5 * 1024 * 1024,
          fileType: 'json',
          importDate: '2024-02-09T16:45:00Z',
          status: 'failed',
          itemsImported: 0,
          itemsFailed: 125,
          duration: '30s',
          importedBy: 'Sarah Wilson',
          course: 'JavaScript Basics',
          category: 'Assessments',
          errors: ['Invalid JSON format', 'Missing required fields: question_id, correct_answer']
        }
      ]);

      setExportHistory([
        {
          id: 1,
          fileName: 'course-backup-2024-02-12.zip',
          fileSize: '890 MB',
          fileSizeBytes: 890 * 1024 * 1024,
          fileType: 'archive',
          exportDate: '2024-02-12T15:30:00Z',
          status: 'completed',
          itemsExported: 234,
          duration: '8m 15s',
          exportedBy: 'Admin User',
          course: 'Full Course Backup',
          category: 'Backup',
          downloadUrl: '/api/downloads/course-backup-2024-02-12.zip',
          expiryDate: '2024-03-12T15:30:00Z'
        },
        {
          id: 2,
          fileName: 'student-progress-report.xlsx',
          fileSize: '5.2 MB',
          fileSizeBytes: 5.2 * 1024 * 1024,
          fileType: 'spreadsheet',
          exportDate: '2024-02-11T11:20:00Z',
          status: 'completed',
          itemsExported: 156,
          duration: '2m 10s',
          exportedBy: 'Jane Smith',
          course: 'React Fundamentals',
          category: 'Reports',
          downloadUrl: '/api/downloads/student-progress-report.xlsx',
          expiryDate: '2024-03-11T11:20:00Z'
        },
        {
          id: 3,
          fileName: 'course-content-export.zip',
          fileSize: '456 MB',
          fileSizeBytes: 456 * 1024 * 1024,
          fileType: 'archive',
          exportDate: '2024-02-10T13:45:00Z',
          status: 'processing',
          itemsExported: 89,
          duration: null,
          exportedBy: 'Mike Johnson',
          course: 'Node.js Backend',
          category: 'Course Content',
          progress: 78
        }
      ]);
    }, 1000);
  }, []);

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    setSelectedFiles(files);
    
    // Simulate file validation
    files.forEach(file => {
      setUploadProgress(prev => ({
        ...prev,
        [file.name]: { progress: 0, status: 'ready' }
      }));
    });
  };

  const handleImport = () => {
    if (selectedFiles.length === 0) return;
    
    setLoading(true);
    
    selectedFiles.forEach((file, index) => {
      // Simulate upload progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          
          setUploadProgress(prev => ({
            ...prev,
            [file.name]: { progress: 100, status: 'completed' }
          }));
          
          // Add to import history
          const newImport = {
            id: Date.now() + index,
            fileName: file.name,
            fileSize: formatBytes(file.size),
            fileSizeBytes: file.size,
            fileType: getFileType(file.name),
            importDate: new Date().toISOString(),
            status: 'completed',
            itemsImported: Math.floor(Math.random() * 100) + 10,
            itemsFailed: Math.floor(Math.random() * 5),
            duration: `${Math.floor(Math.random() * 5) + 1}m ${Math.floor(Math.random() * 60)}s`,
            importedBy: 'Current User',
            course: 'Imported Course',
            category: 'Import'
          };
          
          setImportHistory(prev => [newImport, ...prev]);
        } else {
          setUploadProgress(prev => ({
            ...prev,
            [file.name]: { progress: Math.round(progress), status: 'uploading' }
          }));
        }
      }, 200);
    });
    
    setTimeout(() => {
      setLoading(false);
      setShowImportModal(false);
      setSelectedFiles([]);
      setUploadProgress({});
    }, 5000);
  };

  const handleExport = (exportType) => {
    setLoading(true);
    
    const exportId = Date.now();
    const fileName = `${exportType}-export-${new Date().toISOString().split('T')[0]}.${exportSettings.exportFormat}`;
    
    // Simulate export progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 10;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        
        const newExport = {
          id: exportId,
          fileName: fileName,
          fileSize: `${Math.floor(Math.random() * 500) + 100} MB`,
          fileSizeBytes: (Math.floor(Math.random() * 500) + 100) * 1024 * 1024,
          fileType: 'archive',
          exportDate: new Date().toISOString(),
          status: 'completed',
          itemsExported: Math.floor(Math.random() * 200) + 50,
          duration: `${Math.floor(Math.random() * 10) + 2}m ${Math.floor(Math.random() * 60)}s`,
          exportedBy: 'Current User',
          course: exportType,
          category: 'Export',
          downloadUrl: `/api/downloads/${fileName}`,
          expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        };
        
        setExportHistory(prev => [newExport, ...prev]);
        setExportProgress(prev => ({ ...prev, [exportId]: { progress: 100, status: 'completed' } }));
      } else {
        setExportProgress(prev => ({ ...prev, [exportId]: { progress: Math.round(progress), status: 'processing' } }));
      }
    }, 300);
    
    setTimeout(() => {
      setLoading(false);
      setShowExportModal(false);
    }, 8000);
  };

  const handlePreview = (item) => {
    setPreviewContent(item);
    setShowPreviewModal(true);
  };

  const handleDownload = (item) => {
    if (item.downloadUrl) {
      // Simulate download
      const link = document.createElement('a');
      link.href = item.downloadUrl;
      link.download = item.fileName;
      link.click();
    }
  };

  const handleDelete = (id, type) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      if (type === 'import') {
        setImportHistory(prev => prev.filter(item => item.id !== id));
      } else {
        setExportHistory(prev => prev.filter(item => item.id !== id));
      }
    }
  };

  const getFileType = (fileName) => {
    const extension = fileName.split('.').pop().toLowerCase();
    const types = {
      'zip': 'archive',
      'rar': 'archive',
      '7z': 'archive',
      'pdf': 'document',
      'doc': 'document',
      'docx': 'document',
      'xls': 'spreadsheet',
      'xlsx': 'spreadsheet',
      'ppt': 'presentation',
      'pptx': 'presentation',
      'jpg': 'image',
      'jpeg': 'image',
      'png': 'image',
      'gif': 'image',
      'mp4': 'video',
      'avi': 'video',
      'mov': 'video',
      'mp3': 'audio',
      'wav': 'audio',
      'json': 'json',
      'xml': 'xml',
      'csv': 'csv'
    };
    return types[extension] || 'file';
  };

  const getFileIcon = (fileType) => {
    const icons = {
      'archive': <FaArchive className="text-warning" />,
      'document': <FaFileAlt className="text-primary" />,
      'spreadsheet': <FaFileExcel className="text-success" />,
      'presentation': <FaFilePowerpoint className="text-danger" />,
      'image': <FaFileImage className="text-info" />,
      'video': <FaFileVideo className="text-purple" />,
      'audio': <FaFileAudio className="text-secondary" />,
      'json': <FaFileCode className="text-dark" />,
      'xml': <FaFileCode className="text-dark" />,
      'csv': <FaFileExcel className="text-success" />
    };
    return icons[fileType] || <FaFile className="text-secondary" />;
  };

  const getStatusBadge = (status) => {
    const variants = {
      completed: 'success',
      processing: 'primary',
      failed: 'danger',
      ready: 'secondary',
      uploading: 'warning'
    };
    return <Badge bg={variants[status]}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const filteredImportHistory = importHistory.filter(item => {
    const matchesSearch = item.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.course.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || item.fileType === filterType;
    return matchesSearch && matchesFilter;
  }).sort((a, b) => {
    const aValue = sortBy === 'fileSize' ? a.fileSizeBytes : a[sortBy];
    const bValue = sortBy === 'fileSize' ? b.fileSizeBytes : b[sortBy];
    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const filteredExportHistory = exportHistory.filter(item => {
    const matchesSearch = item.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.course.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || item.fileType === filterType;
    return matchesSearch && matchesFilter;
  }).sort((a, b) => {
    const aValue = sortBy === 'fileSize' ? a.fileSizeBytes : a[sortBy];
    const bValue = sortBy === 'fileSize' ? b.fileSizeBytes : b[sortBy];
    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  return (
    <div className="content-import-export-tool">
      <Container fluid>
        <div className="page-header">
          <Row className="align-items-center">
            <Col>
              <h2>
                <FaFileImport className="me-2" />
                Content Import/Export Tool
              </h2>
              <p className="text-muted">
                Import and export course content, assignments, and media files
              </p>
            </Col>
            <Col xs="auto">
              <Button 
                variant="primary" 
                onClick={() => setShowImportModal(true)}
                className="me-2"
              >
                <FaUpload className="me-2" />Import Content
              </Button>
              <Button 
                variant="outline-primary"
                onClick={() => setShowExportModal(true)}
              >
                <FaDownload className="me-2" />Export Content
              </Button>
            </Col>
          </Row>
        </div>

        <Tabs activeKey={activeTab} onSelect={setActiveTab} className="mb-4">
          <Tab eventKey="import" title="Import History">
            <Card>
              <Card.Header>
                <Row className="align-items-center">
                  <Col md={4}>
                    <Form.Control
                      type="text"
                      placeholder="Search imports..."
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
                      <option value="archive">Archives</option>
                      <option value="document">Documents</option>
                      <option value="spreadsheet">Spreadsheets</option>
                      <option value="image">Images</option>
                      <option value="video">Videos</option>
                    </Form.Select>
                  </Col>
                  <Col md={2}>
                    <Form.Select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="importDate">Import Date</option>
                      <option value="fileName">File Name</option>
                      <option value="fileSize">File Size</option>
                      <option value="status">Status</option>
                    </Form.Select>
                  </Col>
                  <Col md={2}>
                    <Form.Select
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value)}
                    >
                      <option value="desc">Descending</option>
                      <option value="asc">Ascending</option>
                    </Form.Select>
                  </Col>
                </Row>
              </Card.Header>
              <Card.Body className="p-0">
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>File</th>
                      <th>Size</th>
                      <th>Status</th>
                      <th>Items</th>
                      <th>Course</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredImportHistory.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="d-flex align-items-center">
                            {getFileIcon(item.fileType)}
                            <div className="ms-2">
                              <strong>{item.fileName}</strong>
                              <br />
                              <small className="text-muted">{item.category}</small>
                            </div>
                          </div>
                        </td>
                        <td>{item.fileSize}</td>
                        <td>
                          {getStatusBadge(item.status)}
                          {item.status === 'processing' && item.progress && (
                            <>
                              <br />
                              <ProgressBar now={item.progress} style={{ height: '4px', width: '80px' }} />
                              <small>{item.progress}%</small>
                            </>
                          )}
                        </td>
                        <td>
                          <div>
                            <span className="text-success">{item.itemsImported} imported</span>
                            {item.itemsFailed > 0 && (
                              <><br /><span className="text-danger">{item.itemsFailed} failed</span></>
                            )}
                          </div>
                        </td>
                        <td>
                          <div>
                            <strong>{item.course}</strong>
                            <br />
                            <small className="text-muted">by {item.importedBy}</small>
                          </div>
                        </td>
                        <td>
                          <div>
                            {formatDate(item.importDate)}
                            {item.duration && (
                              <><br /><small className="text-muted">{item.duration}</small></>
                            )}
                          </div>
                        </td>
                        <td>
                          <Dropdown>
                            <Dropdown.Toggle variant="outline-secondary" size="sm">
                              Actions
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                              <Dropdown.Item onClick={() => handlePreview(item)}>
                                <FaEye className="me-2" />View Details
                              </Dropdown.Item>
                              {item.status === 'failed' && (
                                <Dropdown.Item onClick={() => {}}>
                                  <FaRedo className="me-2" />Retry Import
                                </Dropdown.Item>
                              )}
                              <Dropdown.Item 
                                onClick={() => handleDelete(item.id, 'import')}
                                className="text-danger"
                              >
                                <FaTrash className="me-2" />Delete
                              </Dropdown.Item>
                            </Dropdown.Menu>
                          </Dropdown>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                {filteredImportHistory.length === 0 && (
                  <div className="text-center py-4">
                    <p className="text-muted">No import history found</p>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Tab>

          <Tab eventKey="export" title="Export History">
            <Card>
              <Card.Header>
                <Row className="align-items-center">
                  <Col md={4}>
                    <Form.Control
                      type="text"
                      placeholder="Search exports..."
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
                      <option value="archive">Archives</option>
                      <option value="document">Documents</option>
                      <option value="spreadsheet">Spreadsheets</option>
                    </Form.Select>
                  </Col>
                  <Col md={2}>
                    <Form.Select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="exportDate">Export Date</option>
                      <option value="fileName">File Name</option>
                      <option value="fileSize">File Size</option>
                      <option value="status">Status</option>
                    </Form.Select>
                  </Col>
                  <Col md={2}>
                    <Form.Select
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value)}
                    >
                      <option value="desc">Descending</option>
                      <option value="asc">Ascending</option>
                    </Form.Select>
                  </Col>
                </Row>
              </Card.Header>
              <Card.Body className="p-0">
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>File</th>
                      <th>Size</th>
                      <th>Status</th>
                      <th>Items</th>
                      <th>Course</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredExportHistory.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="d-flex align-items-center">
                            {getFileIcon(item.fileType)}
                            <div className="ms-2">
                              <strong>{item.fileName}</strong>
                              <br />
                              <small className="text-muted">{item.category}</small>
                            </div>
                          </div>
                        </td>
                        <td>{item.fileSize}</td>
                        <td>
                          {getStatusBadge(item.status)}
                          {item.status === 'processing' && item.progress && (
                            <>
                              <br />
                              <ProgressBar now={item.progress} style={{ height: '4px', width: '80px' }} />
                              <small>{item.progress}%</small>
                            </>
                          )}
                        </td>
                        <td>
                          <span className="text-success">{item.itemsExported} exported</span>
                        </td>
                        <td>
                          <div>
                            <strong>{item.course}</strong>
                            <br />
                            <small className="text-muted">by {item.exportedBy}</small>
                          </div>
                        </td>
                        <td>
                          <div>
                            {formatDate(item.exportDate)}
                            {item.duration && (
                              <><br /><small className="text-muted">{item.duration}</small></>
                            )}
                            {item.expiryDate && (
                              <><br /><small className="text-warning">Expires: {formatDate(item.expiryDate)}</small></>
                            )}
                          </div>
                        </td>
                        <td>
                          <Dropdown>
                            <Dropdown.Toggle variant="outline-secondary" size="sm">
                              Actions
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                              <Dropdown.Item onClick={() => handlePreview(item)}>
                                <FaEye className="me-2" />View Details
                              </Dropdown.Item>
                              {item.status === 'completed' && item.downloadUrl && (
                                <Dropdown.Item onClick={() => handleDownload(item)}>
                                  <FaDownload className="me-2" />Download
                                </Dropdown.Item>
                              )}
                              <Dropdown.Item 
                                onClick={() => handleDelete(item.id, 'export')}
                                className="text-danger"
                              >
                                <FaTrash className="me-2" />Delete
                              </Dropdown.Item>
                            </Dropdown.Menu>
                          </Dropdown>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                {filteredExportHistory.length === 0 && (
                  <div className="text-center py-4">
                    <p className="text-muted">No export history found</p>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Tab>
        </Tabs>
      </Container>

      {/* Import Modal */}
      <Modal show={showImportModal} onHide={() => setShowImportModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Import Content</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Tabs defaultActiveKey="upload">
            <Tab eventKey="upload" title="Upload Files">
              <div className="mb-4">
                <Form.Group>
                  <Form.Label>Select Files</Form.Label>
                  <Form.Control
                    type="file"
                    multiple
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept=".zip,.rar,.7z,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.mp4,.avi,.mov,.mp3,.wav,.json,.xml,.csv"
                  />
                  <Form.Text className="text-muted">
                    Supported formats: ZIP, RAR, 7Z, PDF, DOC, XLS, PPT, Images, Videos, Audio, JSON, XML, CSV
                  </Form.Text>
                </Form.Group>
              </div>
              
              {selectedFiles.length > 0 && (
                <div className="mb-4">
                  <h6>Selected Files:</h6>
                  <ListGroup>
                    {selectedFiles.map((file, index) => (
                      <ListGroup.Item key={index} className="d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center">
                          {getFileIcon(getFileType(file.name))}
                          <div className="ms-2">
                            <strong>{file.name}</strong>
                            <br />
                            <small className="text-muted">{formatBytes(file.size)}</small>
                          </div>
                        </div>
                        {uploadProgress[file.name] && (
                          <div className="text-end">
                            {uploadProgress[file.name].status === 'uploading' ? (
                              <>
                                <small>{uploadProgress[file.name].progress}%</small>
                                <ProgressBar now={uploadProgress[file.name].progress} style={{ width: '100px', height: '4px' }} />
                              </>
                            ) : uploadProgress[file.name].status === 'completed' ? (
                              <Badge bg="success">Completed</Badge>
                            ) : (
                              <Badge bg="secondary">Ready</Badge>
                            )}
                          </div>
                        )}
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                </div>
              )}
            </Tab>
            
            <Tab eventKey="settings" title="Import Settings">
              <Form>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        label="Overwrite existing content"
                        checked={importSettings.overwriteExisting}
                        onChange={(e) => setImportSettings(prev => ({ ...prev, overwriteExisting: e.target.checked }))}
                      />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        label="Preserve folder structure"
                        checked={importSettings.preserveStructure}
                        onChange={(e) => setImportSettings(prev => ({ ...prev, preserveStructure: e.target.checked }))}
                      />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        label="Validate content before import"
                        checked={importSettings.validateContent}
                        onChange={(e) => setImportSettings(prev => ({ ...prev, validateContent: e.target.checked }))}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        label="Create backup before import"
                        checked={importSettings.createBackup}
                        onChange={(e) => setImportSettings(prev => ({ ...prev, createBackup: e.target.checked }))}
                      />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        label="Notify users of new content"
                        checked={importSettings.notifyUsers}
                        onChange={(e) => setImportSettings(prev => ({ ...prev, notifyUsers: e.target.checked }))}
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </Form>
            </Tab>
          </Tabs>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowImportModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleImport}
            disabled={selectedFiles.length === 0 || loading}
          >
            {loading ? <FaSpinner className="me-2" /> : <FaUpload className="me-2" />}
            {loading ? 'Importing...' : 'Start Import'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Export Modal */}
      <Modal show={showExportModal} onHide={() => setShowExportModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Export Content</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Tabs defaultActiveKey="content">
            <Tab eventKey="content" title="Select Content">
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Export Type</Form.Label>
                  <Form.Select>
                    <option value="full-course">Full Course Backup</option>
                    <option value="course-content">Course Content Only</option>
                    <option value="assignments">Assignments & Quizzes</option>
                    <option value="media">Media Files</option>
                    <option value="user-data">User Progress Data</option>
                    <option value="custom">Custom Selection</option>
                  </Form.Select>
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Course Selection</Form.Label>
                  <Form.Select>
                    <option value="all">All Courses</option>
                    <option value="react-fundamentals">React Fundamentals</option>
                    <option value="nodejs-backend">Node.js Backend Development</option>
                    <option value="data-analysis">Data Analysis</option>
                    <option value="digital-media">Digital Media</option>
                  </Form.Select>
                </Form.Group>
              </Form>
            </Tab>
            
            <Tab eventKey="settings" title="Export Settings">
              <Form>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Export Format</Form.Label>
                      <Form.Select
                        value={exportSettings.exportFormat}
                        onChange={(e) => setExportSettings(prev => ({ ...prev, exportFormat: e.target.value }))}
                      >
                        <option value="zip">ZIP Archive</option>
                        <option value="tar">TAR Archive</option>
                        <option value="folder">Folder Structure</option>
                      </Form.Select>
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        label="Include metadata"
                        checked={exportSettings.includeMetadata}
                        onChange={(e) => setExportSettings(prev => ({ ...prev, includeMetadata: e.target.checked }))}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        label="Compress files"
                        checked={exportSettings.compressFiles}
                        onChange={(e) => setExportSettings(prev => ({ ...prev, compressFiles: e.target.checked }))}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        label="Include media files"
                        checked={exportSettings.includeMedia}
                        onChange={(e) => setExportSettings(prev => ({ ...prev, includeMedia: e.target.checked }))}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        label="Include user data"
                        checked={exportSettings.includeUserData}
                        onChange={(e) => setExportSettings(prev => ({ ...prev, includeUserData: e.target.checked }))}
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </Form>
            </Tab>
          </Tabs>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowExportModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={() => handleExport('Course Content')}
            disabled={loading}
          >
            {loading ? <FaSpinner className="me-2" /> : <FaDownload className="me-2" />}
            {loading ? 'Exporting...' : 'Start Export'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Preview Modal */}
      <Modal show={showPreviewModal} onHide={() => setShowPreviewModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Import/Export Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {previewContent && (
            <div>
              <Row>
                <Col md={6}>
                  <h6>File Information</h6>
                  <p><strong>File Name:</strong> {previewContent.fileName}</p>
                  <p><strong>File Size:</strong> {previewContent.fileSize}</p>
                  <p><strong>File Type:</strong> {previewContent.fileType}</p>
                  <p><strong>Status:</strong> {getStatusBadge(previewContent.status)}</p>
                </Col>
                <Col md={6}>
                  <h6>Process Information</h6>
                  <p><strong>Course:</strong> {previewContent.course}</p>
                  <p><strong>Category:</strong> {previewContent.category}</p>
                  <p><strong>Date:</strong> {formatDate(previewContent.importDate || previewContent.exportDate)}</p>
                  <p><strong>Duration:</strong> {previewContent.duration || 'N/A'}</p>
                </Col>
              </Row>
              
              {previewContent.itemsImported !== undefined && (
                <div className="mt-3">
                  <h6>Import Results</h6>
                  <p><strong>Items Imported:</strong> <span className="text-success">{previewContent.itemsImported}</span></p>
                  {previewContent.itemsFailed > 0 && (
                    <p><strong>Items Failed:</strong> <span className="text-danger">{previewContent.itemsFailed}</span></p>
                  )}
                  <p><strong>Imported By:</strong> {previewContent.importedBy}</p>
                </div>
              )}
              
              {previewContent.itemsExported !== undefined && (
                <div className="mt-3">
                  <h6>Export Results</h6>
                  <p><strong>Items Exported:</strong> <span className="text-success">{previewContent.itemsExported}</span></p>
                  <p><strong>Exported By:</strong> {previewContent.exportedBy}</p>
                  {previewContent.downloadUrl && (
                    <p><strong>Download URL:</strong> <a href={previewContent.downloadUrl} target="_blank" rel="noopener noreferrer">Download File</a></p>
                  )}
                  {previewContent.expiryDate && (
                    <p><strong>Expires:</strong> <span className="text-warning">{formatDate(previewContent.expiryDate)}</span></p>
                  )}
                </div>
              )}
              
              {previewContent.errors && previewContent.errors.length > 0 && (
                <div className="mt-3">
                  <h6>Errors</h6>
                  <Alert variant="danger">
                    <ul className="mb-0">
                      {previewContent.errors.map((error, index) => (
                        <li key={index}>{error}</li>
                      ))}
                    </ul>
                  </Alert>
                </div>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPreviewModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ContentImportExportTool;