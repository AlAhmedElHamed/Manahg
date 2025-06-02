import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Tabs, Tab, Button, Alert, Spinner } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import StaffList from './courseStaff/StaffList';
import InviteStaffForm from './courseStaff/InviteStaffForm';
import PendingInvitations from './courseStaff/PendingInvitations';
import { useAuth } from '../../contexts/AuthContext';
import './InstructorTools.css';

const CourseStaffManagement = () => {
  const [activeTab, setActiveTab] = useState('staff');
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [courseStaff, setCourseStaff] = useState([]);
  const [pendingInvitations, setPendingInvitations] = useState([]);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { courseId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser || (currentUser.role !== 'instructor' && currentUser.role !== 'admin')) {
      navigate('/login');
      return;
    }

    fetchData();
  }, [currentUser, navigate, courseId, activeTab]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch course details
      const courseResponse = await axios.get(`/api/courses/${courseId}`);
      setCourse(courseResponse.data);

      // Fetch course staff
      const staffResponse = await axios.get(`/api/courses/${courseId}/staff`);
      
      // Separate active staff from pending invitations
      const active = staffResponse.data.filter(staff => staff.status === 'active');
      const pending = staffResponse.data.filter(staff => staff.status === 'pending');
      
      setCourseStaff(active);
      setPendingInvitations(pending);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load course staff data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleInviteStaff = async (staffData) => {
    try {
      await axios.post(`/api/courses/${courseId}/staff`, staffData);
      setShowInviteForm(false);
      fetchData();
    } catch (err) {
      console.error('Error inviting staff:', err);
      setError('Failed to invite staff. Please try again.');
    }
  };

  const handleUpdateStaff = async (staffId, staffData) => {
    try {
      await axios.put(`/api/staff/${staffId}`, staffData);
      fetchData();
    } catch (err) {
      console.error('Error updating staff:', err);
      setError('Failed to update staff. Please try again.');
    }
  };

  const handleRemoveStaff = async (staffId) => {
    try {
      await axios.delete(`/api/staff/${staffId}`);
      fetchData();
    } catch (err) {
      console.error('Error removing staff:', err);
      setError('Failed to remove staff. Please try again.');
    }
  };

  const handleResendInvitation = async (staffId) => {
    try {
      // Reset the status to pending to trigger a new email
      await axios.put(`/api/staff/${staffId}`, { status: 'pending' });
      fetchData();
    } catch (err) {
      console.error('Error resending invitation:', err);
      setError('Failed to resend invitation. Please try again.');
    }
  };

  if (loading && !course) {
    return (
      <Container className="instructor-tool-container">
        <div className="text-center my-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
        </div>
      </Container>
    );
  }

  return (
    <Container className="instructor-tool-container">
      <h1 className="tool-header">Course Staff Management</h1>
      {course && (
        <p className="tool-description">
          Manage co-instructors and teaching assistants for <strong>{course.title}</strong>
        </p>
      )}

      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="mb-4">
        <Card.Body>
          <Tabs
            activeKey={activeTab}
            onSelect={(k) => setActiveTab(k)}
            className="mb-3"
          >
            <Tab eventKey="staff" title="Active Staff">
              <div className="d-flex justify-content-end mb-3">
                <Button 
                  variant="primary" 
                  onClick={() => setShowInviteForm(true)}
                >
                  Invite New Staff
                </Button>
              </div>
              <StaffList 
                staff={courseStaff} 
                loading={loading} 
                onUpdate={handleUpdateStaff}
                onRemove={handleRemoveStaff}
              />
            </Tab>
            <Tab eventKey="pending" title={`Pending Invitations (${pendingInvitations.length})`}>
              <PendingInvitations 
                invitations={pendingInvitations} 
                loading={loading} 
                onResend={handleResendInvitation}
                onRemove={handleRemoveStaff}
              />
            </Tab>
          </Tabs>
        </Card.Body>
      </Card>

      {showInviteForm && (
        <InviteStaffForm 
          courseId={courseId}
          onSubmit={handleInviteStaff}
          onCancel={() => setShowInviteForm(false)}
        />
      )}
    </Container>
  );
};

export default CourseStaffManagement;
