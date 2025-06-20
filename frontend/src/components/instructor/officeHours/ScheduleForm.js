import React, { useState, useEffect } from 'react';
import { Form, Button, Row, Col, Card, Alert } from 'react-bootstrap';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';


const ScheduleForm = ({ initialData, onSubmit, onCancel, isEditing = false }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    courseId: '',
    location: {
      type: 'online',
      platform: 'zoom',
      link: '',
      address: ''
    },
    recurrence: {
      type: 'weekly',
      startDate: new Date(),
      endDate: null,
      startTime: '09:00',
      endTime: '17:00',
      daysOfWeek: [1, 2, 3, 4, 5], // Monday to Friday
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
    },
    sessionDuration: 30,
    bufferTime: 5,
    maxParticipants: 1,
    isGroupSession: false,
    isActive: true
  });

  useEffect(() => {
    // Fetch courses
    const fetchCourses = async () => {
      try {
        const response = await axios.get('/api/courses/instructor');
        setCourses(response.data.courses || []);
      } catch (err) {
        console.error('Error fetching courses:', err);
        setError('Failed to load courses. Please try again later.');
      }
    };

    fetchCourses();

    // Initialize form data if editing
    if (isEditing && initialData) {
      const { recurrence } = initialData;
      
      const updatedRecurrence = {
        ...recurrence,
        startDate: recurrence.startDate ? new Date(recurrence.startDate) : new Date(),
        endDate: recurrence.endDate ? new Date(recurrence.endDate) : null
      };
      
      setFormData({
        ...initialData,
        recurrence: updatedRecurrence
      });
    }
  }, [isEditing, initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setFormData({
      ...formData,
      [name]: checked
    });
  };

  const handleDaysOfWeekChange = (dayIndex) => {
    const updatedDaysOfWeek = [...formData.recurrence.daysOfWeek];
    
    // If day is already selected, remove it; otherwise add it
    const existingIndex = updatedDaysOfWeek.indexOf(dayIndex);
    if (existingIndex !== -1) {
      updatedDaysOfWeek.splice(existingIndex, 1);
    } else {
      updatedDaysOfWeek.push(dayIndex);
    }
    
    setFormData({
      ...formData,
      recurrence: {
        ...formData.recurrence,
        daysOfWeek: updatedDaysOfWeek
      }
    });
  };

  const handleDateChange = (date, field) => {
    setFormData({
      ...formData,
      recurrence: {
        ...formData.recurrence,
        [field]: date
      }
    });
  };

  const handleDayToggle = (day) => {
    const currentDays = [...formData.recurrence.daysOfWeek];
    const index = currentDays.indexOf(day);
    
    if (index > -1) {
      currentDays.splice(index, 1);
    } else {
      currentDays.push(day);
    }
    
    setFormData({
      ...formData,
      recurrence: {
        ...formData.recurrence,
        daysOfWeek: currentDays
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      // Validate form data
      if (!formData.title) {
        throw new Error('Title is required');
      }
      
      if (!formData.recurrence.startDate) {
        throw new Error('Start date is required');
      }
      
      if (!formData.recurrence.startTime || !formData.recurrence.endTime) {
        throw new Error('Start time and end time are required');
      }
      
      // Submit form data
      await onSubmit(formData);
    } catch (err) {
      console.error('Error submitting form:', err);
      setError(err.message || 'Failed to submit form. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mb-4">
      <Card.Header as="h5">
        {isEditing ? 'Edit Schedule' : 'Create New Office Hours Schedule'}
      </Card.Header>
      <Card.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        
        <Form onSubmit={handleSubmit}>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Title*</Form.Label>
                <Form.Control
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., Weekly Office Hours"
                  required
                />
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Course (Optional)</Form.Label>
                <Form.Select
                  name="courseId"
                  value={formData.courseId || ''}
                  onChange={handleChange}
                >
                  <option value="">General (Not specific to a course)</option>
                  {courses.map(course => (
                    <option key={course._id} value={course._id}>
                      {course.title}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
          
          <Form.Group className="mb-3">
            <Form.Label>Description (Optional)</Form.Label>
            <Form.Control
              as="textarea"
              name="description"
              value={formData.description || ''}
              onChange={handleChange}
              placeholder="Provide additional details about these office hours"
              rows={3}
            />
          </Form.Group>
          
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Location Type*</Form.Label>
                <Form.Select
                  name="location.type"
                  value={formData.location.type}
                  onChange={handleChange}
                  required
                >
                  <option value="online">Online</option>
                  <option value="in-person">In-Person</option>
                  <option value="hybrid">Hybrid (Both)</option>
                </Form.Select>
              </Form.Group>
            </Col>
            
            {(formData.location.type === 'online' || formData.location.type === 'hybrid') && (
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Online Platform</Form.Label>
                  <Form.Select
                    name="location.platform"
                    value={formData.location.platform}
                    onChange={handleChange}
                  >
                    <option value="zoom">Zoom</option>
                    <option value="teams">Microsoft Teams</option>
                    <option value="meet">Google Meet</option>
                    <option value="other">Other</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            )}
            
            {(formData.location.type === 'online' || formData.location.type === 'hybrid') && (
              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label>Meeting Link (Optional)</Form.Label>
                  <Form.Control
                    type="text"
                    name="location.link"
                    value={formData.location.link || ''}
                    onChange={handleChange}
                    placeholder="e.g., https://zoom.us/j/123456789"
                  />
                  <Form.Text className="text-muted">
                    You can add this later or it will be generated automatically for scheduled sessions.
                  </Form.Text>
                </Form.Group>
              </Col>
            )}
            
            {(formData.location.type === 'in-person' || formData.location.type === 'hybrid') && (
              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label>Physical Location</Form.Label>
                  <Form.Control
                    type="text"
                    name="location.address"
                    value={formData.location.address || ''}
                    onChange={handleChange}
                    placeholder="e.g., Room 101, Building A"
                  />
                </Form.Group>
              </Col>
            )}
          </Row>
          
          <Card className="mb-3">
            <Card.Header>Schedule</Card.Header>
            <Card.Body>
              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Recurrence Pattern*</Form.Label>
                    <Form.Select
                      name="recurrence.type"
                      value={formData.recurrence.type}
                      onChange={handleChange}
                      required
                    >
                      <option value="one-time">One-time</option>
                      <option value="weekly">Weekly</option>
                      <option value="biweekly">Bi-weekly</option>
                      <option value="monthly">Monthly</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Time Zone</Form.Label>
                    <Form.Control
                      type="text"
                      value={formData.recurrence.timeZone}
                      disabled
                    />
                  </Form.Group>
                </Col>
              </Row>
              
              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Start Date*</Form.Label>
                    <DatePicker
                      selected={formData.recurrence.startDate}
                      onChange={(date) => handleDateChange(date, 'startDate')}
                      className="form-control"
                      dateFormat="MMMM d, yyyy"
                      minDate={new Date()}
                      required
                    />
                  </Form.Group>
                </Col>
                
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>End Date (Optional)</Form.Label>
                    <DatePicker
                      selected={formData.recurrence.endDate}
                      onChange={(date) => handleDateChange(date, 'endDate')}
                      className="form-control"
                      dateFormat="MMMM d, yyyy"
                      minDate={formData.recurrence.startDate}
                      isClearable
                      placeholderText="No end date"
                    />
                    <Form.Text className="text-muted">
                      If not specified, sessions will be generated for 3 months.
                    </Form.Text>
                  </Form.Group>
                </Col>
              </Row>
              
              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Start Time*</Form.Label>
                    <Form.Control
                      type="time"
                      name="recurrence.startTime"
                      value={formData.recurrence.startTime}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>
                </Col>
                
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>End Time*</Form.Label>
                    <Form.Control
                      type="time"
                      name="recurrence.endTime"
                      value={formData.recurrence.endTime}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>
              
              {formData.recurrence.type !== 'one-time' && (
                <Form.Group className="mb-3">
                  <Form.Label>Days of Week</Form.Label>
                  <div className="d-flex flex-wrap">
                    {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day, index) => (
                      <Form.Check
                        key={day}
                        type="checkbox"
                        id={`day-${index}`}
                        label={day}
                        checked={formData.recurrence.daysOfWeek.includes(index)}
                        onChange={() => handleDaysOfWeekChange(index)}
                        className="me-3 mb-2"
                      />
                    ))}
                  </div>
                </Form.Group>
              )}
            </Card.Body>
          </Card>
          
          <Card className="mb-3">
            <Card.Header>Session Settings</Card.Header>
            <Card.Body>
              <Row className="mb-3">
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Session Duration (minutes)*</Form.Label>
                    <Form.Control
                      type="number"
                      name="sessionDuration"
                      value={formData.sessionDuration}
                      onChange={handleChange}
                      min={5}
                      max={240}
                      required
                    />
                  </Form.Group>
                </Col>
                
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Buffer Time (minutes)</Form.Label>
                    <Form.Control
                      type="number"
                      name="bufferTime"
                      value={formData.bufferTime}
                      onChange={handleChange}
                      min={0}
                      max={60}
                    />
                    <Form.Text className="text-muted">
                      Time between sessions.
                    </Form.Text>
                  </Form.Group>
                </Col>
                
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Max Participants*</Form.Label>
                    <Form.Control
                      type="number"
                      name="maxParticipants"
                      value={formData.maxParticipants}
                      onChange={handleChange}
                      min={1}
                      max={50}
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>
              
              <Form.Group className="mb-3">
                <Form.Check
                  type="checkbox"
                  id="isGroupSession"
                  name="isGroupSession"
                  label="Allow group sessions (multiple students can book the same time slot)"
                  checked={formData.isGroupSession}
                  onChange={handleCheckboxChange}
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Check
                  type="checkbox"
                  id="isActive"
                  name="isActive"
                  label="Active (students can book sessions)"
                  checked={formData.isActive}
                  onChange={handleCheckboxChange}
                />
              </Form.Group>
            </Card.Body>
          </Card>
          
          <div className="d-flex justify-content-end">
            <Button variant="secondary" onClick={onCancel} className="me-2">
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? 'Saving...' : isEditing ? 'Update Schedule' : 'Create Schedule'}
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default ScheduleForm;
