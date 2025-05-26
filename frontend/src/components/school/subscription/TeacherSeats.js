import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaUserPlus, FaSearch, FaUserTimes, FaUserCog, FaChalkboardTeacher } from 'react-icons/fa';

const TeacherSeats = ({ teacherSeats }) => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showRemoveConfirmation, setShowRemoveConfirmation] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);

  // Filter teachers based on search term
  const filteredTeachers = teacherSeats.teachers.filter(teacher => 
    teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRemoveTeacher = (teacher) => {
    setSelectedTeacher(teacher);
    setShowRemoveConfirmation(true);
  };

  const confirmRemoveTeacher = () => {
    // In a real application, this would make an API call to remove the teacher
    console.log('Removing teacher:', selectedTeacher);
    
    // Reset state
    setShowRemoveConfirmation(false);
    setSelectedTeacher(null);
    
    // Show success message
    alert(t('school.teacherRemoveSuccess', 'Teacher has been removed successfully!'));
  };

  const handleUpgradeSeats = () => {
    setShowUpgradeModal(true);
  };

  const confirmUpgradeSeats = (additionalSeats) => {
    // In a real application, this would make an API call to upgrade seats
    console.log('Upgrading seats by:', additionalSeats);
    
    // Reset state
    setShowUpgradeModal(false);
    
    // Show success message
    alert(t('school.seatsUpgradeSuccess', 'Your teacher seats have been upgraded successfully!'));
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
        <h2>{t('school.teacherSeats', 'Teacher Seats')}</h2>
        <div className="seats-actions">
          <div className="search-container">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder={t('school.searchTeachers', 'Search teachers...')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          <button 
            className="add-teacher-button"
            onClick={() => window.location.href = '/school/teachers/invite'}
          >
            <FaUserPlus />
            {t('school.inviteTeacher', 'Invite Teacher')}
          </button>
        </div>
      </div>

      <div className="seats-summary">
        <div className="seats-usage">
          <div className="usage-bar">
            <div 
              className="usage-progress" 
              style={{ width: `${(teacherSeats.used / teacherSeats.total) * 100}%` }}
            ></div>
          </div>
          <div className="usage-text">
            <span className="seats-used">{teacherSeats.used}</span>
            <span className="seats-separator">/</span>
            <span className="seats-total">{teacherSeats.total}</span>
            <span className="seats-label">{t('school.seatsUsed', 'seats used')}</span>
          </div>
        </div>
        <div className="seats-actions">
          <button 
            className="upgrade-seats-button"
            onClick={handleUpgradeSeats}
          >
            {t('school.upgradeSeats', 'Upgrade Seats')}
          </button>
        </div>
      </div>

      {filteredTeachers.length === 0 ? (
        <div className="no-teachers">
          <FaChalkboardTeacher className="no-teachers-icon" />
          <p>{t('school.noTeachers', 'No teachers found matching your search criteria.')}</p>
        </div>
      ) : (
        <div className="teachers-table-container">
          <table className="teachers-table">
            <thead>
              <tr>
                <th>{t('school.name', 'Name')}</th>
                <th>{t('school.email', 'Email')}</th>
                <th>{t('school.department', 'Department')}</th>
                <th>{t('school.courses', 'Courses')}</th>
                <th>{t('school.lastActive', 'Last Active')}</th>
                <th>{t('school.actions', 'Actions')}</th>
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
                      title={t('school.manageTeacher', 'Manage Teacher')}
                    >
                      <FaUserCog />
                    </button>
                    <button 
                      className="remove-teacher-button"
                      onClick={() => handleRemoveTeacher(teacher)}
                      title={t('school.removeTeacher', 'Remove Teacher')}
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
        <div className="modal-overlay">
          <div className="upgrade-modal">
            <div className="modal-header">
              <h3>{t('school.upgradeTeacherSeats', 'Upgrade Teacher Seats')}</h3>
              <button 
                className="close-modal-button"
                onClick={() => setShowUpgradeModal(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-content">
              <p>{t('school.upgradeSeatsDesc', 'Add more teacher seats to your subscription. Each additional seat will be prorated for your current billing cycle.')}</p>
              
              <div className="seats-options">
                <div className="seat-option" onClick={() => confirmUpgradeSeats(5)}>
                  <div className="seat-amount">+5</div>
                  <div className="seat-price">$49</div>
                  <div className="seat-period">{t('school.perSeatPerMonth', 'per seat/month')}</div>
                </div>
                <div className="seat-option" onClick={() => confirmUpgradeSeats(10)}>
                  <div className="seat-amount">+10</div>
                  <div className="seat-price">$45</div>
                  <div className="seat-period">{t('school.perSeatPerMonth', 'per seat/month')}</div>
                  <div className="seat-badge">{t('school.popular', 'Popular')}</div>
                </div>
                <div className="seat-option" onClick={() => confirmUpgradeSeats(20)}>
                  <div className="seat-amount">+20</div>
                  <div className="seat-price">$39</div>
                  <div className="seat-period">{t('school.perSeatPerMonth', 'per seat/month')}</div>
                  <div className="seat-badge">{t('school.bestValue', 'Best Value')}</div>
                </div>
              </div>
              
              <div className="custom-seats">
                <p>{t('school.needMoreSeats', 'Need more seats?')}</p>
                <button 
                  className="contact-sales-button"
                  onClick={() => window.location.href = '/contact-sales'}
                >
                  {t('school.contactSales', 'Contact Sales')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Remove Teacher Confirmation Modal */}
      {showRemoveConfirmation && selectedTeacher && (
        <div className="modal-overlay">
          <div className="confirmation-modal">
            <div className="modal-header">
              <h3>{t('school.confirmRemoveTeacher', 'Confirm Remove Teacher')}</h3>
              <button 
                className="close-modal-button"
                onClick={() => {
                  setShowRemoveConfirmation(false);
                  setSelectedTeacher(null);
                }}
              >
                &times;
              </button>
            </div>
            <div className="modal-content">
              <p>
                {t('school.removeTeacherConfirmation', 'Are you sure you want to remove {{name}} from your school? This will revoke their access to the platform and all their courses will be archived.', { name: selectedTeacher.name })}
              </p>
              
              <div className="teacher-info">
                <div className="info-item">
                  <span className="info-label">{t('school.name', 'Name')}:</span>
                  <span className="info-value">{selectedTeacher.name}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">{t('school.email', 'Email')}:</span>
                  <span className="info-value">{selectedTeacher.email}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">{t('school.department', 'Department')}:</span>
                  <span className="info-value">{selectedTeacher.department}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">{t('school.courses', 'Courses')}:</span>
                  <span className="info-value">{selectedTeacher.courses}</span>
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button 
                className="cancel-button"
                onClick={() => {
                  setShowRemoveConfirmation(false);
                  setSelectedTeacher(null);
                }}
              >
                {t('school.cancel', 'Cancel')}
              </button>
              <button 
                className="confirm-remove-button"
                onClick={confirmRemoveTeacher}
              >
                {t('school.removeTeacher', 'Remove Teacher')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherSeats;
