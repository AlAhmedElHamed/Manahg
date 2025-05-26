import React, {useState, useEffect, useCallback} from 'react';
import axios from 'axios';
import './RoleAssignment.css';

const RoleAssignment = () => {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    role: 'student',
    message: ''
  });
  const [roles, setRoles] = useState([]);

  
const fetchData = useCallback(async () => {
    try {
      // Get token from localStorage
      const token = localStorage.getItem('token');
      
      // Authentication required
      const config = {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      };
      
      // Fetch invitations and roles data
      setLoading(true);
      
      // Fetch invitations
      const invitationsResponse = await axios.get('/api/admin/invitations', config);
      setInvitations(invitationsResponse.data);
      
      // Fetch roles
      const rolesResponse = await axios.get('/api/admin/roles', config);
      setRoles(rolesResponse.data);
      
      setLoading(false);
    } catch (err) {
      setError('Failed to load data');
      setLoading(false);
    }
  }, []); // Fetch invitations and roles data
  
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };

  // Send invitation
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError('');
      setSuccessMessage('');
      
      // Get token from localStorage
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('Authentication required');
        setLoading(false);
        return;
      }
      
      const config = {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      };
      
      // Send invitation
      const response = await axios.post(
        '/api/admin/invitations', 
        formData, 
        config
      );
      
      // Update invitations list
      setInvitations(prevInvitations => [response.data.invitation, ...prevInvitations]);
      
      // Reset form
      setFormData({
        email: '',
        name: '',
        role: 'student',
        message: ''
      });
      
      setSuccessMessage('Invitation sent successfully');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send invitation');
      console.error('Error sending invitation:', err);
    } finally {
      setLoading(false);
    }
  };

  // Resend invitation
  const handleResend = async (id) => {
    try {
      setLoading(true);
      setError('');
      setSuccessMessage('');
      
      // Get token from localStorage
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('Authentication required');
        setLoading(false);
        return;
      }
      
      const config = {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      };
      
      // Resend invitation
      const response = await axios.post(
        `/api/admin/invitations/${id}/resend`, 
        {}, 
        config
      );
      
      // Update invitation in the list
      setInvitations(prevInvitations => 
        prevInvitations.map(invitation => 
          invitation._id === id ? response.data.invitation : invitation
        )
      );
      
      setSuccessMessage('Invitation resent successfully');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend invitation');
      console.error('Error resending invitation:', err);
    } finally {
      setLoading(false);
    }
  };

  // Delete invitation
  const handleDelete = async (id) => {
    try {
      setLoading(true);
      setError('');
      setSuccessMessage('');
      
      // Get token from localStorage
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('Authentication required');
        setLoading(false);
        return;
      }
      
      const config = {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      };
      
      // Delete invitation
      await axios.delete(`/api/admin/invitations/${id}`, config);
      
      // Remove invitation from the list
      setInvitations(prevInvitations => 
        prevInvitations.filter(invitation => invitation._id !== id)
      );
      
      setSuccessMessage('Invitation deleted successfully');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete invitation');
      console.error('Error deleting invitation:', err);
    } finally {
      setLoading(false);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (loading && !invitations.length && !roles.length) {
    return <div className="loading">Loading invitation data...</div>;
  }

  return (
    <div className="role-assignment-container">
      <h2>Role Assignment</h2>
      
      {error && <div className="alert alert-danger">{error}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}
      
      <div className="role-assignment-content">
        <div className="invitation-form-container">
          <h3>Invite New User</h3>
          <form className="invitation-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email Address*</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="name">Name*</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="role">Role*</label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="form-control"
                required
              >
                {roles.map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="message">Personal Message (Optional)</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                className="form-control"
                rows="3"
                placeholder="Add a personal message to the invitation email..."
              ></textarea>
            </div>
            
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Send Invitation'}
            </button>
          </form>
        </div>
        
        <div className="invitations-list-container">
          <h3>Pending Invitations</h3>
          
          {invitations.length === 0 ? (
            <div className="no-invitations">
              <p>No pending invitations found.</p>
            </div>
          ) : (
            <div className="invitations-table-container">
              <table className="invitations-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Sent</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invitations.map(invitation => (
                    <tr key={invitation._id}>
                      <td>{invitation.name}</td>
                      <td>{invitation.email}</td>
                      <td>
                        <span className={`role-badge role-${invitation.role}`}>
                          {invitation.role}
                        </span>
                      </td>
                      <td>{formatDate(invitation.createdAt)}</td>
                      <td>
                        <span className={`status-badge status-${invitation.status}`}>
                          {invitation.status}
                        </span>
                      </td>
                      <td className="actions-cell">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => handleResend(invitation._id)}
                          disabled={loading}
                        >
                          Resend
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(invitation._id)}
                          disabled={loading}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoleAssignment;
