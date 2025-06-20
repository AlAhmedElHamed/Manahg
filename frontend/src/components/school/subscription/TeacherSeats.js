import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaUserPlus, FaSearch, FaUserTimes, FaUserCog, FaChalkboardTeacher,
  FaSpinner, FaExclamationTriangle, FaCheck, FaUndo, FaInfoCircle
} from 'react-icons/fa';
import { 
  getTeacherSeats, getTeachers, removeTeacher, upgradeTeacherSeats, inviteTeachers
} from '../../../services/schoolService';

const TeacherSeats = () => {
  // Use multiple namespaces for translations
  const { t } = useTranslation(['settings', 'common']);
  
  // State variables
  const [searchTerm, setSearchTerm] = useState('');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showRemoveConfirmation, setShowRemoveConfirmation] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  
  // API-related state
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  
  // Data state
  const [teacherSeatsData, setTeacherSeatsData] = useState({
    total: 0,
    used: 0,
    teachers: []
  });

  // Data fetching
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Fetch teacher seats data
      const seatsData = await getTeacherSeats();
      
      // Fetch teachers list
      const teachersData = await getTeachers();
      
      // Combine the data
      setTeacherSeatsData({
        total: seatsData.totalSeats || 0,
        used: seatsData.usedSeats || 0,
        teachers: teachersData || []
      });
    } catch (err) {
      console.error('Error fetching teacher seats data:', err);
      setError(t('errors.loadFailed', 'Failed to load teacher seats information. Please try again.', { ns: 'common' }));
    } finally {
      setIsLoading(false);
    }
  }, [t]);
  
  // Load data on component mount
  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  // Filter teachers based on search term
  const filteredTeachers = teacherSeatsData.teachers.filter(teacher => 
    teacher.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    teacher.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRemoveTeacher = (teacher) => {
    setSelectedTeacher(teacher);
    setShowRemoveConfirmation(true);
  };

  const confirmRemoveTeacher = async () => {
    if (!selectedTeacher?.id) return;
    
    setIsSubmitting(true);
    setError(null);
    setSuccessMessage('');
    
    try {
      // Call API to remove the teacher
      await removeTeacher(selectedTeacher.id);
      
      // Update local state to reflect the change
      setTeacherSeatsData(prev => ({
        ...prev,
        used: Math.max(0, prev.used - 1),
        teachers: prev.teachers.filter(t => t.id !== selectedTeacher.id)
      }));
      
      // Show success message
      setSuccessMessage(t('teachers.removeSuccess', 'Teacher {{name}} has been removed successfully!', { 
        name: selectedTeacher.name,
        ns: 'settings' 
      }));
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error(`Error removing teacher ${selectedTeacher.id}:`, err);
      setError(t('teachers.removeError', 'Failed to remove teacher. Please try again.', { ns: 'settings' }));
    } finally {
      // Reset state
      setIsSubmitting(false);
      setShowRemoveConfirmation(false);
      setSelectedTeacher(null);
    }
  };

  const handleUpgradeSeats = () => {
    setShowUpgradeModal(true);
  };

  const confirmUpgradeSeats = async (additionalSeats) => {
    if (!additionalSeats || additionalSeats <= 0) return;
    
    setIsSubmitting(true);
    setError(null);
    setSuccessMessage('');
    
    try {
      // Call API to upgrade seats
      const result = await upgradeTeacherSeats({ additionalSeats });
      
      // Update local state to reflect the change
      setTeacherSeatsData(prev => ({
        ...prev,
        total: result.totalSeats || (prev.total + additionalSeats)
      }));
      
      // Show success message
      setSuccessMessage(t('subscription.upgradeSuccess', 'Successfully upgraded to {{seats}} teacher seats!', { 
        seats: result.totalSeats || (teacherSeatsData.total + additionalSeats),
        ns: 'settings' 
      }));
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error upgrading teacher seats:', err);
      setError(t('subscription.upgradeError', 'Failed to upgrade teacher seats. Please try again.', { ns: 'settings' }));
    } finally {
      // Reset state
      setIsSubmitting(false);
      setShowUpgradeModal(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric'
    }).format(date);
  };

  return (
    <div className="teacher-seats">
      <div className="seats-header">
        <h2>{t('teachers.seats', 'Teacher Seats', { ns: 'settings' })}</h2>
        <div className="seats-actions">
          <div className="search-container">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder={t('teachers.search', 'Search teachers...', { ns: 'settings' })}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
              disabled={isLoading}
              aria-label={t('teachers.search', 'Search teachers', { ns: 'settings' })}
            />
          </div>
          <button 
            className="add-teacher-button"
            onClick={() => window.location.href = '/school/teachers/invite'}
            disabled={isLoading || isSubmitting}
            aria-label={t('teachers.invite', 'Invite Teacher', { ns: 'settings' })}
          >
            <FaUserPlus />
            {t('teachers.invite', 'Invite Teacher', { ns: 'settings' })}
          </button>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="error-message" role="alert">
          <FaExclamationTriangle aria-hidden="true" />
          <span>{error}</span>
          <button 
            onClick={fetchData} 
            className="retry-button"
            aria-label={t('actions.retry', 'Retry', { ns: 'common' })}
          >
            <FaUndo />
            {t('actions.retry', 'Retry', { ns: 'common' })}
          </button>
        </div>
      )}

      {/* Success message */}
      {successMessage && (
        <div className="success-message" role="status">
          <FaCheck aria-hidden="true" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Loading state */}
      {isLoading ? (
        <div className="loading-container" aria-live="polite">
          <FaSpinner className="spinner" aria-hidden="true" />
          <span>{t('status.loading', 'Loading teacher seats information...', { ns: 'common' })}</span>
        </div>
      ) : (
        <div className="seats-summary">
          <div className="seats-usage">
            <div className="usage-bar">
              <div 
                className="usage-progress" 
                style={{ width: `${(teacherSeatsData.used / teacherSeatsData.total) * 100}%` }}
                aria-hidden="true"
              ></div>
            </div>
            <div className="usage-text">
              <span className="seats-used">{teacherSeatsData.used}</span>
              <span className="seats-separator">/</span>
              <span className="seats-total">{teacherSeatsData.total}</span>
              <span className="seats-label">
                {t('teachers.seatsUsed', 'seats used', { ns: 'settings' })}
              </span>
              <span className="screen-reader-only">
                {t('teachers.seatsUsageDescription', '{{used}} out of {{total}} teacher seats are currently in use', { 
                  used: teacherSeatsData.used,
                  total: teacherSeatsData.total,
                  ns: 'settings'
                })}
              </span>
            </div>
          </div>
          <button 
            className="upgrade-seats-button"
            onClick={handleUpgradeSeats}
            disabled={isSubmitting}
            aria-label={t('subscription.upgradeSeats', 'Upgrade Teacher Seats', { ns: 'settings' })}
          >
            {t('subscription.upgradeSeats', 'Upgrade Seats', { ns: 'settings' })}
          </button>
        </div>
      )}

      {!isLoading && filteredTeachers.length === 0 && (
        <div className="no-teachers">
          <FaChalkboardTeacher className="no-teachers-icon" />
          <p>{t('teachers.noResults', 'No teachers found matching your search criteria.', { ns: 'settings' })}</p>
        </div>
      )}
      
      {!isLoading && filteredTeachers.length > 0 && (
        <div className="teachers-table-container">
          <table className="teachers-table">
            <thead>
              <tr>
                <th>{t('teachers.name', 'Name', { ns: 'settings' })}</th>
                <th>{t('teachers.email', 'Email', { ns: 'settings' })}</th>
                <th>{t('teachers.department', 'Department', { ns: 'settings' })}</th>
                <th>{t('teachers.courses', 'Courses', { ns: 'settings' })}</th>
                <th>{t('teachers.lastActive', 'Last Active', { ns: 'settings' })}</th>
                <th>{t('teachers.actions', 'Actions', { ns: 'settings' })}</th>
              </tr>
            </thead>
            <tbody>
              {filteredTeachers.map((teacher) => (
                <tr key={teacher.id}>
                  <td className="teacher-name">{teacher.name}</td>
                  <td>{teacher.email}</td>
                  <td>{teacher.department}</td>
                  <td className="teacher-courses">{teacher.courses}</td>
                  <td>{formatDate(teacher.lastActive)}</td>
                  <td className="teacher-actions">
                    <button 
                      className="manage-teacher-button"
                      onClick={() => window.location.href = `/school/teachers/${teacher.id}`}
                      title={t('teachers.manage', 'Manage Teacher', { ns: 'settings' })}
                      aria-label={t('teachers.manage', 'Manage Teacher', { ns: 'settings' })}
                      disabled={isSubmitting}
                    >
                      <FaUserCog />
                    </button>
                    <button 
                      className="remove-teacher-button"
                      onClick={() => handleRemoveTeacher(teacher)}
                      title={t('teachers.remove', 'Remove Teacher', { ns: 'settings' })}
                      aria-label={t('teachers.remove', 'Remove Teacher', { ns: 'settings' })}
                      disabled={isSubmitting}
                    >
                      <FaUserTimes />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Upgrade Seats Modal */}
      {showUpgradeModal && (
        <div className="modal-overlay" role="dialog" aria-labelledby="upgrade-modal-title">
          <div className="modal-content">
            <h3 id="upgrade-modal-title">{t('subscription.upgradeSeats', 'Upgrade Teacher Seats', { ns: 'settings' })}</h3>
            <p>
              {t('subscription.currentSeats', 'Current seats: {{seats}}', { 
                seats: teacherSeatsData.total,
                ns: 'settings' 
              })}
            </p>
            
            <div className="form-group">
              <label htmlFor="additionalSeats">
                {t('subscription.additionalSeats', 'Additional seats to purchase:', { ns: 'settings' })}
              </label>
              <input 
                type="number" 
                id="additionalSeats"
                min="1"
                defaultValue="1"
                disabled={isSubmitting}
                aria-label={t('subscription.additionalSeats', 'Additional seats to purchase', { ns: 'settings' })}
              />
            </div>
            
            <div className="seats-options">
              <div className="seat-option" onClick={() => confirmUpgradeSeats(5)}>
                <div className="seat-amount">+5</div>
                <div className="seat-price">$49</div>
                <div className="seat-period">{t('subscription.perSeatPerMonth', 'per seat/month', { ns: 'settings' })}</div>
              </div>
              <div className="seat-option" onClick={() => confirmUpgradeSeats(10)}>
                <div className="seat-amount">+10</div>
                <div className="seat-price">$45</div>
                <div className="seat-period">{t('subscription.perSeatPerMonth', 'per seat/month', { ns: 'settings' })}</div>
                <div className="seat-badge">{t('subscription.popular', 'Popular', { ns: 'settings' })}</div>
              </div>
              <div className="seat-option" onClick={() => confirmUpgradeSeats(20)}>
                <div className="seat-amount">+20</div>
                <div className="seat-price">$39</div>
                <div className="seat-period">{t('subscription.perSeatPerMonth', 'per seat/month', { ns: 'settings' })}</div>
                <div className="seat-badge">{t('subscription.bestValue', 'Best Value', { ns: 'settings' })}</div>
              </div>
            </div>
            
            <div className="custom-seats">
              <p>{t('subscription.needMoreSeats', 'Need more seats?', { ns: 'settings' })}</p>
              <button 
                className="contact-sales-button"
                onClick={() => window.location.href = '/contact-sales'}
                aria-label={t('subscription.contactSales', 'Contact Sales', { ns: 'settings' })}
              >
                {t('subscription.contactSales', 'Contact Sales', { ns: 'settings' })}
              </button>
            </div>
            
            <div className="modal-actions">
              <button 
                className="cancel-button"
                onClick={() => setShowUpgradeModal(false)}
                disabled={isSubmitting}
                aria-label={t('actions.cancel', 'Cancel', { ns: 'common' })}
              >
                {t('actions.cancel', 'Cancel', { ns: 'common' })}
              </button>
              <button 
                className="confirm-button"
                onClick={() => {
                  const input = document.getElementById('additionalSeats');
                  const value = parseInt(input.value, 10);
                  confirmUpgradeSeats(value);
                }}
                disabled={isSubmitting}
                aria-label={t('actions.confirm', 'Confirm', { ns: 'common' })}
              >
                {isSubmitting ? (
                  <>
                    <FaSpinner className="spinner" aria-hidden="true" />
                    {t('status.processing', 'Processing...', { ns: 'common' })}
                  </>
                ) : (
                  t('actions.confirm', 'Confirm', { ns: 'common' })
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remove Teacher Confirmation Modal */}
      {showRemoveConfirmation && selectedTeacher && (
        <div className="modal-overlay" role="dialog" aria-labelledby="remove-modal-title">
          <div className="modal-content">
            <h3 id="remove-modal-title">{t('teachers.removeConfirmTitle', 'Remove Teacher', { ns: 'settings' })}</h3>
            <p>
              {t('teachers.removeConfirmMessage', 'Are you sure you want to remove {{name}} ({{email}})? This action cannot be undone.', { 
                name: selectedTeacher.name,
                email: selectedTeacher.email,
                ns: 'settings' 
              })}
            </p>
            
            <div className="modal-actions">
              <button 
                className="cancel-button"
                onClick={() => {
                  setShowRemoveConfirmation(false);
                  setSelectedTeacher(null);
                }}
                disabled={isSubmitting}
                aria-label={t('actions.cancel', 'Cancel', { ns: 'common' })}
              >
                {t('actions.cancel', 'Cancel', { ns: 'common' })}
              </button>
              <button 
                className="confirm-button danger"
                onClick={confirmRemoveTeacher}
                disabled={isSubmitting}
                aria-label={t('actions.remove', 'Remove', { ns: 'common' })}
              >
                {isSubmitting ? (
                  <>
                    <FaSpinner className="spinner" aria-hidden="true" />
                    {t('status.processing', 'Processing...', { ns: 'common' })}
                  </>
                ) : (
                  t('actions.remove', 'Remove', { ns: 'common' })
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherSeats;

