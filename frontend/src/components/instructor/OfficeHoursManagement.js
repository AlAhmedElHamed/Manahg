import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Tabs, Tab, Button, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ScheduleList from './officeHours/ScheduleList';
import SessionList from './officeHours/SessionList';
import BookingList from './officeHours/BookingList';
import ScheduleForm from './officeHours/ScheduleForm';
import { useAuth } from '../../contexts/AuthContext';
import './InstructorTools.css';

const OfficeHoursManagement = () => {
  const [activeTab, setActiveTab] = useState('schedules');
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [schedules, setSchedules] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser || currentUser.role !== 'instructor') {
      navigate('/login');
      return;
    }

    fetchData();
  }, [currentUser, navigate, activeTab]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (activeTab === 'schedules') {
        const response = await axios.get('/api/office-hours/schedules/instructor');
        setSchedules(response.data.schedules);
      } else if (activeTab === 'sessions') {
        const response = await axios.get('/api/office-hours/sessions/instructor');
        setSessions(response.data.sessions);
      } else if (activeTab === 'bookings') {
        const response = await axios.get('/api/office-hours/bookings/instructor');
        setBookings(response.data.bookings);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSchedule = async (scheduleData) => {
    try {
      await axios.post('/api/office-hours/schedules', scheduleData);
      setShowScheduleForm(false);
      fetchData();
    } catch (err) {
      console.error('Error creating schedule:', err);
      setError('Failed to create schedule. Please try again.');
    }
  };

  const handleUpdateSchedule = async (scheduleId, scheduleData) => {
    try {
      await axios.put(`/api/office-hours/schedules/${scheduleId}`, scheduleData);
      fetchData();
    } catch (err) {
      console.error('Error updating schedule:', err);
      setError('Failed to update schedule. Please try again.');
    }
  };

  const handleDeleteSchedule = async (scheduleId) => {
    try {
      await axios.delete(`/api/office-hours/schedules/${scheduleId}`);
      fetchData();
    } catch (err) {
      console.error('Error deleting schedule:', err);
      setError('Failed to delete schedule. Please try again.');
    }
  };

  const handleCancelSession = async (sessionId, reason) => {
    try {
      await axios.post(`/api/office-hours/sessions/${sessionId}/cancel`, { cancellationReason: reason });
      fetchData();
    } catch (err) {
      console.error('Error cancelling session:', err);
      setError('Failed to cancel session. Please try again.');
    }
  };

  return (
    <Container className="instructor-tool-container">
      <h1 className="tool-header">Office Hours Management</h1>
      <p className="tool-description">
        Manage your office hours schedules, sessions, and student bookings.
      </p>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="mb-4">
        <Card.Body>
          <Tabs
            activeKey={activeTab}
            onSelect={(k) => setActiveTab(k)}
            className="mb-3"
          >
            <Tab eventKey="schedules" title="Schedules">
              <div className="d-flex justify-content-end mb-3">
                <Button 
                  variant="primary" 
                  onClick={() => setShowScheduleForm(true)}
                >
                  Create New Schedule
                </Button>
              </div>
              <ScheduleList 
                schedules={schedules} 
                loading={loading} 
                onUpdate={handleUpdateSchedule}
                onDelete={handleDeleteSchedule}
              />
            </Tab>
            <Tab eventKey="sessions" title="Sessions">
              <SessionList 
                sessions={sessions} 
                loading={loading} 
                onCancel={handleCancelSession}
              />
            </Tab>
            <Tab eventKey="bookings" title="Bookings">
              <BookingList 
                bookings={bookings} 
                loading={loading} 
              />
            </Tab>
          </Tabs>
        </Card.Body>
      </Card>

      {showScheduleForm && (
        <ScheduleForm 
          onSubmit={handleCreateSchedule}
          onCancel={() => setShowScheduleForm(false)}
        />
      )}
    </Container>
  );
};

export default OfficeHoursManagement;
