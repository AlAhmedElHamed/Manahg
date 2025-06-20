import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaPlus, FaUpload, FaTimes } from 'react-icons/fa';
import { inviteTeachers, processTeacherInviteCsv, getDepartments } from '../../../services/schoolService';


const TeacherInvite = () => {
  const { t } = useTranslation('users');
  const navigate = useNavigate();
  
  // Form state
  const [inviteMethod, setInviteMethod] = useState('email');
  const [emails, setEmails] = useState(['']);
  const [csvFile, setCsvFile] = useState(null);
  const [departments, setDepartments] = useState([]);
  // const [isLoadingDepartments, setIsLoadingDepartments] = useState(false); // Unused variable
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  
  // Fetch departments on component mount
  useEffect(() => {
    const fetchDepartments = async () => {
      // setIsLoadingDepartments(true); // Calls to unused state setter
      try {
        const departmentsData = await getDepartments();
        if (Array.isArray(departmentsData)) {
          setDepartments(departmentsData);
        }
      } catch (error) {
        console.error('Error fetching departments:', error);
      } finally {
        // setIsLoadingDepartments(false); // Calls to unused state setter
      }
    };
    
    fetchDepartments();
  }, []);

  // Handle adding a new email input field
  const handleAddEmail = () => {
    setEmails([...emails, '']);
  };

  // Handle removing an email input field
  const handleRemoveEmail = (index) => {
    const newEmails = [...emails];
    newEmails.splice(index, 1);
    setEmails(newEmails);
  };

  // Handle email input change
  const handleEmailChange = (index, value) => {
    const newEmails = [...emails];
    newEmails[index] = value;
    setEmails(newEmails);
  };

  // Handle CSV file upload
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setCsvFile(file);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const newErrors = {};
    
    if (inviteMethod === 'email') {
      // Validate emails
      const validEmails = emails.filter(email => email.trim() !== '');
      
      if (validEmails.length === 0) {
        newErrors.emails = 'Please enter at least one email address';
      } else {
        // Check email format
        const invalidEmails = validEmails.filter(email => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
        
        if (invalidEmails.length > 0) {
          newErrors.emails = `Invalid email format: ${invalidEmails.join(', ')}`;
        }
      }
    } else if (inviteMethod === 'csv' && !csvFile) {
      newErrors.csv = 'Please upload a CSV file';
    }
    
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length === 0) {
      setIsSubmitting(true);
      
      try {
        if (inviteMethod === 'email') {
          // Send email invitations
          const validEmails = emails.filter(email => email.trim() !== '');
          
          // Using await but not storing response
          await inviteTeachers({
            emails: validEmails,
            departmentId: selectedDepartment || undefined,
            customMessage: customMessage || undefined
          });
          
          setSuccessMessage(`Invitation sent to ${validEmails.length} teachers`);
        } else {
          // Process CSV file
          const formData = new FormData();
          formData.append('file', csvFile);
          
          if (selectedDepartment) {
            formData.append('departmentId', selectedDepartment);
          }
          
          if (customMessage) {
            formData.append('customMessage', customMessage);
          }
          
          const response = await processTeacherInviteCsv(formData);
          
          setSuccessMessage(`CSV processed successfully. ${response.successful || 0} invitations sent.`);
        }
        
        // Reset form
        setEmails(['']);
        setCsvFile(null);
        setSelectedDepartment('');
        setCustomMessage('');
      } catch (error) {
        console.error('Error inviting teachers:', error);
        setErrors({ submit: error.message || 'Failed to send invitations. Please try again.' });
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="teacher-invite-page">
      <div className="page-header">
        <div className="header-navigation">
          <Link to="/school/teachers" className="back-link">
            <FaArrowLeft />
            <span>{t('common.backToTeachers', 'Back to Teachers')}</span>
          </Link>
        </div>
        <div className="header-content">
          <h1 className="page-title">{t('school.inviteTeachers', 'Invite Teachers')}</h1>
          <p className="page-description">{t('school.inviteTeachersDesc', 'Invite teachers to join your school and start creating courses.')}</p>
        </div>
      </div>

      {successMessage && (
        <div className="success-message">
          {successMessage}
        </div>
      )}

      <div className="invite-container">
        <div className="invite-methods">
          <div 
            className={`method-tab ${inviteMethod === 'email' ? 'active' : ''}`}
            onClick={() => setInviteMethod('email')}
          >
            {t('school.inviteByEmail', 'Invite by Email')}
          </div>
          <div 
            className={`method-tab ${inviteMethod === 'csv' ? 'active' : ''}`}
            onClick={() => setInviteMethod('csv')}
          >
            {t('school.bulkInvite', 'Bulk Invite (CSV)')}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="invite-form">
          {inviteMethod === 'email' ? (
            <div className="email-invite-section">
              <div className="form-group">
                <label className="form-label">{t('school.teacherEmails', 'Teacher Emails')}</label>
                <div className="email-inputs">
                  {emails.map((email, index) => (
                    <div className="email-input-group" key={index}>
                      <input
                        type="email"
                        placeholder={t('common.emailAddress', 'Email address')}
                        value={email}
                        onChange={(e) => handleEmailChange(index, e.target.value)}
                        className="form-input"
                      />
                      {emails.length > 1 && (
                        <button 
                          type="button" 
                          className="remove-email-button"
                          onClick={() => handleRemoveEmail(index)}
                        >
                          <FaTimes />
                        </button>
                      )}
                    </div>
                  ))}
                  <button 
                    type="button" 
                    className="add-email-button"
                    onClick={handleAddEmail}
                  >
                    <FaPlus />
                    <span>{t('school.addAnotherEmail', 'Add another email')}</span>
                  </button>
                </div>
                {errors.emails && <div className="error-message">{errors.emails}</div>}
              </div>
            </div>
          ) : (
            <div className="csv-invite-section">
              <div className="form-group">
                <label className="form-label">{t('school.uploadCsvFile', 'Upload CSV File')}</label>
                <div className="file-upload-container">
                  <input
                    type="file"
                    id="csv-file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="file-input"
                  />
                  <label htmlFor="csv-file" className="file-upload-label">
                    <FaUpload />
                    <span>
                      {csvFile 
                        ? csvFile.name 
                        : t('school.chooseCsvFile', 'Choose CSV file')}
                    </span>
                  </label>
                </div>
                {errors.file && <div className="error-message">{errors.file}</div>}
                <div className="csv-template">
                  <p>{t('school.csvTemplateInfo', 'Download our CSV template to ensure correct formatting:')}</p>
                  <a href="/templates/teacher-invite-template.csv" download className="template-link">
                    {t('school.downloadTemplate', 'Download Template')}
                  </a>
                </div>
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">{t('common.department', 'Department')}</label>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="form-select"
            >
              <option value="">{t('common.selectDepartment', 'Select Department')}</option>
              {departments.map(dept => (
                <option key={dept.id} value={dept.id}>{dept.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">{t('school.customMessage', 'Custom Message (Optional)')}</label>
            <textarea
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              placeholder={t('school.customMessagePlaceholder', 'Add a personal message to your invitation...')}
              className="form-textarea"
              rows={4}
            ></textarea>
          </div>

          {errors.submit && <div className="error-message">{errors.submit}</div>}

          <div className="form-actions">
            <button 
              type="button" 
              className="cancel-button"
              onClick={() => navigate('/school/teachers')}
            >
              {t('common.cancel', 'Cancel')}
            </button>
            <button 
              type="submit" 
              className="submit-button"
              disabled={isSubmitting}
            >
              {isSubmitting 
                ? t('common.sending', 'Sending...') 
                : t('school.sendInvitations', 'Send Invitations')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TeacherInvite;
