import React, { useState } from 'react';
import { Table, Button, Badge, Spinner, Modal, Form } from 'react-bootstrap';
import { format } from 'date-fns';
import ScheduleForm from './ScheduleForm';
 


const ScheduleList = ({ schedules, loading, onUpdate, onDelete }) => {
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [currentSchedule, setCurrentSchedule] = useState(null);

  const handleEditClick = (schedule) => {
    setCurrentSchedule(schedule);
    setShowEditModal(true);
  };

  const handleDeleteClick = (schedule) => {
    setCurrentSchedule(schedule);
    setShowDeleteModal(true);
  };

  const handleUpdateSubmit = (updatedData) => {
    onUpdate(currentSchedule._id, updatedData);
    setShowEditModal(false);
  };

  const handleDeleteConfirm = () => {
    onDelete(currentSchedule._id);
    setShowDeleteModal(false);
  };

  const formatRecurrence = (recurrence) => {
    if (!recurrence) return 'N/A';

    const { type, daysOfWeek, startDate, endDate, startTime, endTime } = recurrence;
    
    let recurrenceText = '';
    
    switch (type) {
      case 'one-time':
        recurrenceText = 'One-time';
        break;
      case 'weekly':
        recurrenceText = 'Weekly';
        break;
      case 'biweekly':
        recurrenceText = 'Bi-weekly';
        break;
      case 'monthly':
        recurrenceText = 'Monthly';
        break;
      default:
        recurrenceText = type;
    }

    // Add days of week if available
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    if (schedule.recurrence && schedule.recurrence.daysOfWeek) {
      const selectedDays = daysOfWeek.map(day => days[day]).join(', ');
      recurrenceText += ` (${selectedDays})`;
    }

    // Add time range
    if (startTime && endTime) {
      recurrenceText += ` from ${startTime} to ${endTime}`;
    }

    return recurrenceText;
  };

  if (loading) {
    return (
      <div className="text-center my-4">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  if (!schedules || schedules.length === 0) {
    return (
      <div className="text-center my-4">
        <p>No office hours schedules found. Create a new schedule to get started.</p>
      </div>
    );
  }

  return (
    <>
      <Table responsive striped hover>
        <thead>
          <tr>
            <th>Title</th>
            <th>Course</th>
            <th>Recurrence</th>
            <th>Location</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {schedules.map((schedule) => (
            <tr key={schedule._id}>
              <td>{schedule.title}</td>
              <td>{schedule.courseId ? schedule.courseId.title : 'General'}</td>
              <td>{formatRecurrence(schedule.recurrence)}</td>
              <td>
                {schedule.location?.type === 'online' 
                  ? 'Online' 
                  : schedule.location?.address || 'N/A'}
              </td>
              <td>
                <Badge bg={schedule.isActive ? 'success' : 'secondary'}>
                  {schedule.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </td>
              <td>
                <Button 
                  variant="outline-primary" 
                  size="sm" 
                  className="me-2"
                  onClick={() => handleEditClick(schedule)}
                >
                  Edit
                </Button>
                <Button 
                  variant="outline-danger" 
                  size="sm"
                  onClick={() => handleDeleteClick(schedule)}
                >
                  Delete
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Edit Modal */}
      {showEditModal && currentSchedule && (
        <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>Edit Schedule</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <ScheduleForm 
              initialData={currentSchedule}
              onSubmit={handleUpdateSubmit}
              onCancel={() => setShowEditModal(false)}
              isEditing={true}
            />
          </Modal.Body>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete the schedule "{currentSchedule?.title}"?</p>
          <p className="text-danger">This will also delete all associated sessions and bookings.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteConfirm}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ScheduleList;
