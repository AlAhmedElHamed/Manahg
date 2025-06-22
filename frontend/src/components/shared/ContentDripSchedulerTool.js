import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Table, Badge, Alert, Modal, Tabs, Tab, ProgressBar, Dropdown } from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash, FaPlay, FaPause, FaStop, FaClock, FaCalendarAlt, FaUsers, FaChartLine, FaCog, FaEye, FaCopy, FaDownload, FaUpload, FaFilter, FaSearch, FaSort } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import './ContentDripSchedulerTool.css';

const ContentDripSchedulerTool = () => {
  const { t } = useTranslation();
  const [schedules, setSchedules] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [activeTab, setActiveTab] = useState('schedules');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('created_date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [loading, setLoading] = useState(false);
  const [newSchedule, setNewSchedule] = useState({
    name: '',
    description: '',
    course_id: '',
    start_date: '',
    end_date: '',
    drip_type: 'sequential',
    drip_interval: 1,
    drip_unit: 'days',
    timezone: 'UTC',
    status: 'draft',
    content_items: []
  });

  // Mock data
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setCourses([
        { id: 1, title: 'React Fundamentals', modules: 8, lessons: 24 },
        { id: 2, title: 'Advanced JavaScript', modules: 6, lessons: 18 },
        { id: 3, title: 'Node.js Backend Development', modules: 10, lessons: 30 },
        { id: 4, title: 'Full Stack Web Development', modules: 12, lessons: 36 }
      ]);

      setSchedules([
        {
          id: 1,
          name: 'React Course Weekly Release',
          description: 'Release one module per week for React Fundamentals course',
          course_id: 1,
          course_title: 'React Fundamentals',
          start_date: '2024-02-01',
          end_date: '2024-04-01',
          drip_type: 'sequential',
          drip_interval: 7,
          drip_unit: 'days',
          timezone: 'UTC',
          status: 'active',
          enrolled_students: 156,
          completion_rate: 78,
          next_release: '2024-02-15',
          content_items: [
            { id: 1, type: 'module', title: 'Introduction to React', release_date: '2024-02-01', status: 'released' },
            { id: 2, type: 'module', title: 'Components and Props', release_date: '2024-02-08', status: 'released' },
            { id: 3, type: 'module', title: 'State and Lifecycle', release_date: '2024-02-15', status: 'scheduled' },
            { id: 4, type: 'module', title: 'Handling Events', release_date: '2024-02-22', status: 'scheduled' }
          ],
          created_date: '2024-01-15',
          updated_date: '2024-02-10'
        },
        {
          id: 2,
          name: 'JavaScript Daily Lessons',
          description: 'Release one lesson daily for Advanced JavaScript course',
          course_id: 2,
          course_title: 'Advanced JavaScript',
          start_date: '2024-02-05',
          end_date: '2024-03-05',
          drip_type: 'sequential',
          drip_interval: 1,
          drip_unit: 'days',
          timezone: 'EST',
          status: 'paused',
          enrolled_students: 89,
          completion_rate: 65,
          next_release: '2024-02-16',
          content_items: [
            { id: 1, type: 'lesson', title: 'Closures and Scope', release_date: '2024-02-05', status: 'released' },
            { id: 2, type: 'lesson', title: 'Promises and Async/Await', release_date: '2024-02-06', status: 'released' },
            { id: 3, type: 'lesson', title: 'ES6+ Features', release_date: '2024-02-07', status: 'released' }
          ],
          created_date: '2024-01-20',
          updated_date: '2024-02-12'
        },
        {
          id: 3,
          name: 'Node.js Bi-weekly Modules',
          description: 'Release modules every two weeks for Node.js course',
          course_id: 3,
          course_title: 'Node.js Backend Development',
          start_date: '2024-03-01',
          end_date: '2024-06-01',
          drip_type: 'sequential',
          drip_interval: 14,
          drip_unit: 'days',
          timezone: 'PST',
          status: 'draft',
          enrolled_students: 0,
          completion_rate: 0,
          next_release: '2024-03-01',
          content_items: [],
          created_date: '2024-02-10',
          updated_date: '2024-02-10'
        }
      ]);
    }, 1000);
  }, []);

  const filteredSchedules = schedules.filter(schedule => {
    const matchesSearch = schedule.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         schedule.course_title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || schedule.status === filterStatus;
    return matchesSearch && matchesFilter;
  }).sort((a, b) => {
    const aValue = a[sortBy];
    const bValue = b[sortBy];
    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const handleCreateSchedule = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      const newId = Math.max(...schedules.map(s => s.id)) + 1;
      const schedule = {
        ...newSchedule,
        id: newId,
        course_title: courses.find(c => c.id === parseInt(newSchedule.course_id))?.title || '',
        enrolled_students: 0,
        completion_rate: 0,
        next_release: newSchedule.start_date,
        created_date: new Date().toISOString().split('T')[0],
        updated_date: new Date().toISOString().split('T')[0]
      };
      setSchedules([...schedules, schedule]);
      setNewSchedule({
        name: '',
        description: '',
        course_id: '',
        start_date: '',
        end_date: '',
        drip_type: 'sequential',
        drip_interval: 1,
        drip_unit: 'days',
        timezone: 'UTC',
        status: 'draft',
        content_items: []
      });
      setShowCreateModal(false);
      setLoading(false);
    }, 1500);
  };

  const handleUpdateSchedule = () => {
    setLoading(true);
    setTimeout(() => {
      setSchedules(schedules.map(s => 
        s.id === selectedSchedule.id 
          ? { ...selectedSchedule, updated_date: new Date().toISOString().split('T')[0] }
          : s
      ));
      setShowEditModal(false);
      setSelectedSchedule(null);
      setLoading(false);
    }, 1500);
  };

  const handleDeleteSchedule = (id) => {
    if (window.confirm('Are you sure you want to delete this schedule?')) {
      setSchedules(schedules.filter(s => s.id !== id));
    }
  };

  const handleStatusChange = (id, newStatus) => {
    setSchedules(schedules.map(s => 
      s.id === id 
        ? { ...s, status: newStatus, updated_date: new Date().toISOString().split('T')[0] }
        : s
    ));
  };

  const getStatusBadge = (status) => {
    const variants = {
      active: 'success',
      paused: 'warning',
      draft: 'secondary',
      completed: 'info',
      cancelled: 'danger'
    };
    return <Badge variant={variants[status]}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const calculateProgress = (schedule) => {
    if (!schedule.content_items.length) return 0;
    const released = schedule.content_items.filter(item => item.status === 'released').length;
    return Math.round((released / schedule.content_items.length) * 100);
  };

  const exportSchedule = (schedule) => {
    const dataStr = JSON.stringify(schedule, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `schedule_${schedule.name.replace(/\s+/g, '_')}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  return (
    <div className="content-drip-scheduler-tool">
      <Container fluid>
        <div className="page-header">
          <Row className="align-items-center">
            <Col>
              <h2>Content Drip Scheduler</h2>
              <p className="text-muted">Manage automated content release schedules for your courses</p>
            </Col>
            <Col xs="auto">
              <Button 
                variant="primary" 
                onClick={() => setShowCreateModal(true)}
                className="me-2"
              >
                <FaPlus className="me-2" />Create Schedule
              </Button>
              <Button variant="outline-secondary">
                <FaUpload className="me-2" />Import
              </Button>
            </Col>
          </Row>
        </div>

        <Tabs activeKey={activeTab} onSelect={setActiveTab} className="mb-4">
          <Tab eventKey="schedules" title="Schedules">
            <Card>
              <Card.Header>
                <Row className="align-items-center">
                  <Col md={4}>
                    <Form.Control
                      type="text"
                      placeholder="Search schedules..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </Col>
                  <Col md={2}>
                    <Form.Select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                    >
                      <option value="all">All Status</option>
                      <option value="active">Active</option>
                      <option value="paused">Paused</option>
                      <option value="draft">Draft</option>
                      <option value="completed">Completed</option>
                    </Form.Select>
                  </Col>
                  <Col md={2}>
                    <Form.Select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="created_date">Created Date</option>
                      <option value="name">Name</option>
                      <option value="status">Status</option>
                      <option value="enrolled_students">Students</option>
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
                      <th>Schedule Name</th>
                      <th>Course</th>
                      <th>Status</th>
                      <th>Progress</th>
                      <th>Students</th>
                      <th>Next Release</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSchedules.map((schedule) => (
                      <tr key={schedule.id}>
                        <td>
                          <div>
                            <strong>{schedule.name}</strong>
                            <br />
                            <small className="text-muted">{schedule.description}</small>
                          </div>
                        </td>
                        <td>{schedule.course_title}</td>
                        <td>{getStatusBadge(schedule.status)}</td>
                        <td>
                          <div className="progress-info">
                            <ProgressBar 
                              now={calculateProgress(schedule)} 
                              label={`${calculateProgress(schedule)}%`}
                              style={{ height: '20px' }}
                            />
                          </div>
                        </td>
                        <td>
                          <FaUsers className="me-1" />
                          {schedule.enrolled_students}
                        </td>
                        <td>
                          <FaClock className="me-1" />
                          {formatDate(schedule.next_release)}
                        </td>
                        <td>
                          <Dropdown>
                            <Dropdown.Toggle variant="outline-secondary" size="sm">
                              Actions
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                              <Dropdown.Item 
                                onClick={() => {
                                  setSelectedSchedule(schedule);
                                  setShowEditModal(true);
                                }}
                              >
                                <FaEdit className="me-2" />Edit
                              </Dropdown.Item>
                              <Dropdown.Item 
                                onClick={() => {
                                  setSelectedSchedule(schedule);
                                  setShowPreviewModal(true);
                                }}
                              >
                                <FaEye className="me-2" />Preview
                              </Dropdown.Item>
                              <Dropdown.Item 
                                onClick={() => {
                                  setSelectedSchedule(schedule);
                                  setShowAnalyticsModal(true);
                                }}
                              >
                                <FaChartLine className="me-2" />Analytics
                              </Dropdown.Item>
                              <Dropdown.Divider />
                              {schedule.status === 'active' ? (
                                <Dropdown.Item 
                                  onClick={() => handleStatusChange(schedule.id, 'paused')}
                                >
                                  <FaPause className="me-2" />Pause
                                </Dropdown.Item>
                              ) : schedule.status === 'paused' ? (
                                <Dropdown.Item 
                                  onClick={() => handleStatusChange(schedule.id, 'active')}
                                >
                                  <FaPlay className="me-2" />Resume
                                </Dropdown.Item>
                              ) : (
                                <Dropdown.Item 
                                  onClick={() => handleStatusChange(schedule.id, 'active')}
                                >
                                  <FaPlay className="me-2" />Start
                                </Dropdown.Item>
                              )}
                              <Dropdown.Item onClick={() => exportSchedule(schedule)}>
                                <FaDownload className="me-2" />Export
                              </Dropdown.Item>
                              <Dropdown.Item onClick={() => {}}>  {/* Duplicate functionality */}
                                <FaCopy className="me-2" />Duplicate
                              </Dropdown.Item>
                              <Dropdown.Divider />
                              <Dropdown.Item 
                                className="text-danger"
                                onClick={() => handleDeleteSchedule(schedule.id)}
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
                {filteredSchedules.length === 0 && (
                  <div className="text-center py-4">
                    <p className="text-muted">No schedules found</p>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Tab>

          <Tab eventKey="analytics" title="Analytics">
            <Row>
              <Col md={6}>
                <Card className="mb-4">
                  <Card.Header>
                    <h6>Schedule Performance</h6>
                  </Card.Header>
                  <Card.Body>
                    <div className="stat-item">
                      <div className="stat-value">3</div>
                      <div className="stat-label">Active Schedules</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-value">245</div>
                      <div className="stat-label">Total Students</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-value">72%</div>
                      <div className="stat-label">Avg Completion Rate</div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={6}>
                <Card className="mb-4">
                  <Card.Header>
                    <h6>Content Release Stats</h6>
                  </Card.Header>
                  <Card.Body>
                    <div className="stat-item">
                      <div className="stat-value">42</div>
                      <div className="stat-label">Content Items Released</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-value">18</div>
                      <div className="stat-label">Scheduled Releases</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-value">95%</div>
                      <div className="stat-label">On-time Release Rate</div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Tab>

          <Tab eventKey="settings" title="Settings">
            <Card>
              <Card.Header>
                <h6>Global Drip Settings</h6>
              </Card.Header>
              <Card.Body>
                <Form>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Default Timezone</Form.Label>
                        <Form.Select>
                          <option value="UTC">UTC</option>
                          <option value="EST">Eastern Time</option>
                          <option value="PST">Pacific Time</option>
                          <option value="CST">Central Time</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Default Release Time</Form.Label>
                        <Form.Control type="time" defaultValue="09:00" />
                      </Form.Group>
                    </Col>
                  </Row>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Check 
                          type="checkbox" 
                          label="Send email notifications on content release" 
                          defaultChecked
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Check 
                          type="checkbox" 
                          label="Allow students to access future content early" 
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  <Button variant="primary">Save Settings</Button>
                </Form>
              </Card.Body>
            </Card>
          </Tab>
        </Tabs>
      </Container>

      {/* Create Schedule Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Create New Drip Schedule</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Schedule Name *</Form.Label>
                  <Form.Control
                    type="text"
                    value={newSchedule.name}
                    onChange={(e) => setNewSchedule({...newSchedule, name: e.target.value})}
                    placeholder="Enter schedule name"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Course *</Form.Label>
                  <Form.Select
                    value={newSchedule.course_id}
                    onChange={(e) => setNewSchedule({...newSchedule, course_id: e.target.value})}
                  >
                    <option value="">Select a course</option>
                    {courses.map(course => (
                      <option key={course.id} value={course.id}>{course.title}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={newSchedule.description}
                onChange={(e) => setNewSchedule({...newSchedule, description: e.target.value})}
                placeholder="Enter schedule description"
              />
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Start Date *</Form.Label>
                  <Form.Control
                    type="date"
                    value={newSchedule.start_date}
                    onChange={(e) => setNewSchedule({...newSchedule, start_date: e.target.value})}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>End Date</Form.Label>
                  <Form.Control
                    type="date"
                    value={newSchedule.end_date}
                    onChange={(e) => setNewSchedule({...newSchedule, end_date: e.target.value})}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Drip Type</Form.Label>
                  <Form.Select
                    value={newSchedule.drip_type}
                    onChange={(e) => setNewSchedule({...newSchedule, drip_type: e.target.value})}
                  >
                    <option value="sequential">Sequential</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="completion_based">Completion Based</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Interval</Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    value={newSchedule.drip_interval}
                    onChange={(e) => setNewSchedule({...newSchedule, drip_interval: parseInt(e.target.value)})}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Unit</Form.Label>
                  <Form.Select
                    value={newSchedule.drip_unit}
                    onChange={(e) => setNewSchedule({...newSchedule, drip_unit: e.target.value})}
                  >
                    <option value="hours">Hours</option>
                    <option value="days">Days</option>
                    <option value="weeks">Weeks</option>
                    <option value="months">Months</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Timezone</Form.Label>
                  <Form.Select
                    value={newSchedule.timezone}
                    onChange={(e) => setNewSchedule({...newSchedule, timezone: e.target.value})}
                  >
                    <option value="UTC">UTC</option>
                    <option value="EST">Eastern Time</option>
                    <option value="PST">Pacific Time</option>
                    <option value="CST">Central Time</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    value={newSchedule.status}
                    onChange={(e) => setNewSchedule({...newSchedule, status: e.target.value})}
                  >
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleCreateSchedule}
            disabled={loading || !newSchedule.name || !newSchedule.course_id || !newSchedule.start_date}
          >
            {loading ? 'Creating...' : 'Create Schedule'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Schedule Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Schedule</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedSchedule && (
            <Form>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Schedule Name</Form.Label>
                    <Form.Control
                      type="text"
                      value={selectedSchedule.name}
                      onChange={(e) => setSelectedSchedule({...selectedSchedule, name: e.target.value})}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Status</Form.Label>
                    <Form.Select
                      value={selectedSchedule.status}
                      onChange={(e) => setSelectedSchedule({...selectedSchedule, status: e.target.value})}
                    >
                      <option value="draft">Draft</option>
                      <option value="active">Active</option>
                      <option value="paused">Paused</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>
              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={selectedSchedule.description}
                  onChange={(e) => setSelectedSchedule({...selectedSchedule, description: e.target.value})}
                />
              </Form.Group>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Start Date</Form.Label>
                    <Form.Control
                      type="date"
                      value={selectedSchedule.start_date}
                      onChange={(e) => setSelectedSchedule({...selectedSchedule, start_date: e.target.value})}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>End Date</Form.Label>
                    <Form.Control
                      type="date"
                      value={selectedSchedule.end_date}
                      onChange={(e) => setSelectedSchedule({...selectedSchedule, end_date: e.target.value})}
                    />
                  </Form.Group>
                </Col>
              </Row>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleUpdateSchedule}
            disabled={loading}
          >
            {loading ? 'Updating...' : 'Update Schedule'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Preview Modal */}
      <Modal show={showPreviewModal} onHide={() => setShowPreviewModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Schedule Preview</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedSchedule && (
            <div>
              <h5>{selectedSchedule.name}</h5>
              <p className="text-muted">{selectedSchedule.description}</p>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Course:</strong> {selectedSchedule.course_title}
                </Col>
                <Col md={6}>
                  <strong>Status:</strong> {getStatusBadge(selectedSchedule.status)}
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Start Date:</strong> {formatDate(selectedSchedule.start_date)}
                </Col>
                <Col md={6}>
                  <strong>End Date:</strong> {formatDate(selectedSchedule.end_date)}
                </Col>
              </Row>
              <h6>Content Release Schedule</h6>
              <Table striped>
                <thead>
                  <tr>
                    <th>Content</th>
                    <th>Type</th>
                    <th>Release Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedSchedule.content_items.map((item, index) => (
                    <tr key={index}>
                      <td>{item.title}</td>
                      <td>
                        <Badge variant="outline-primary">{item.type}</Badge>
                      </td>
                      <td>{formatDate(item.release_date)}</td>
                      <td>
                        <Badge variant={item.status === 'released' ? 'success' : 'warning'}>
                          {item.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPreviewModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Analytics Modal */}
      <Modal show={showAnalyticsModal} onHide={() => setShowAnalyticsModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Schedule Analytics</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedSchedule && (
            <div>
              <h5>{selectedSchedule.name} - Analytics</h5>
              <Row className="mb-4">
                <Col md={3}>
                  <Card className="text-center">
                    <Card.Body>
                      <h3 className="text-primary">{selectedSchedule.enrolled_students}</h3>
                      <p className="mb-0">Enrolled Students</p>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="text-center">
                    <Card.Body>
                      <h3 className="text-success">{selectedSchedule.completion_rate}%</h3>
                      <p className="mb-0">Completion Rate</p>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="text-center">
                    <Card.Body>
                      <h3 className="text-info">{calculateProgress(selectedSchedule)}%</h3>
                      <p className="mb-0">Content Released</p>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="text-center">
                    <Card.Body>
                      <h3 className="text-warning">{selectedSchedule.content_items.length}</h3>
                      <p className="mb-0">Total Content Items</p>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
              <Alert variant="info">
                <strong>Next Release:</strong> {formatDate(selectedSchedule.next_release)}
              </Alert>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAnalyticsModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ContentDripSchedulerTool;