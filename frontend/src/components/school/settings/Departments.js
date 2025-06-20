import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaBuilding, FaPlus, FaEdit, FaTrash, FaSearch, 
  FaSpinner, FaExclamationTriangle, FaCheck 
} from 'react-icons/fa';
import { 
  getDepartments, 
  createDepartment, 
  updateDepartment, 
  deleteDepartment 
} from '../../../services/schoolService';
import './settings.css';

const Departments = () => {
  const { t } = useTranslation('settings');
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getDepartments();
      setDepartments(data || []);
    } catch (err) {
      console.error('Error fetching departments:', err);
      setError(t('departments.fetchError', 'Failed to load departments'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: ''
    });
    setFormError(null);
  };

  const handleAddDepartment = () => {
    resetForm();
    setShowAddModal(true);
  };

  const handleEditDepartment = (department) => {
    setSelectedDepartment(department);
    setFormData({
      name: department.name,
      description: department.description || ''
    });
    setShowEditModal(true);
  };

  const handleDeleteDepartment = (department) => {
    setSelectedDepartment(department);
    setShowDeleteModal(true);
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setFormError(t('departments.nameRequired', 'Department name is required'));
      return false;
    }
    return true;
  };

  const handleSubmitAdd = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    setFormError(null);
    
    try {
      const newDepartment = await createDepartment(formData);
      
      // Update departments list with new department
      setDepartments(prev => [...prev, newDepartment]);
      
      // Show success message
      setSuccess(t('departments.addSuccess', 'Department added successfully'));
      
      // Close modal after a delay
      setTimeout(() => {
        setShowAddModal(false);
        setSuccess(null);
      }, 1500);
      
    } catch (err) {
      console.error('Error creating department:', err);
      setFormError(err.message || t('departments.addError', 'Failed to add department'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitEdit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    setFormError(null);
    
    try {
      const updatedDepartment = await updateDepartment(selectedDepartment.id, formData);
      
      // Update departments list with updated department
      setDepartments(prev => 
        prev.map(dept => 
          dept.id === selectedDepartment.id ? updatedDepartment : dept
        )
      );
      
      // Show success message
      setSuccess(t('departments.updateSuccess', 'Department updated successfully'));
      
      // Close modal after a delay
      setTimeout(() => {
        setShowEditModal(false);
        setSelectedDepartment(null);
        setSuccess(null);
      }, 1500);
      
    } catch (err) {
      console.error('Error updating department:', err);
      setFormError(err.message || t('departments.updateError', 'Failed to update department'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedDepartment) return;
    
    setIsSubmitting(true);
    setFormError(null);
    
    try {
      await deleteDepartment(selectedDepartment.id);
      
      // Remove deleted department from list
      setDepartments(prev => 
        prev.filter(dept => dept.id !== selectedDepartment.id)
      );
      
      // Show success message
      setSuccess(t('departments.deleteSuccess', 'Department deleted successfully'));
      
      // Close modal after a delay
      setTimeout(() => {
        setShowDeleteModal(false);
        setSelectedDepartment(null);
        setSuccess(null);
      }, 1500);
      
    } catch (err) {
      console.error('Error deleting department:', err);
      setFormError(err.message || t('departments.deleteError', 'Failed to delete department'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter departments based on search term
  const filteredDepartments = departments.filter(department => 
    department.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (department.description && department.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (isLoading) {
    return (
      <div className="loading-container">
        <FaSpinner className="loading-spinner" />
        <p>{t('departments.loading', 'Loading departments...')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <FaExclamationTriangle className="error-icon" />
        <p>{error}</p>
        <button 
          className="btn btn-primary" 
          onClick={fetchDepartments}
        >
          {t('common.retry', 'Retry')}
        </button>
      </div>
    );
  }

  return (
    <div className="departments-container">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">
            <FaBuilding className="header-icon" />
            {t('departments.title', 'Department Management')}
          </h1>
          <p className="page-description">
            {t('departments.description', 'Create and manage departments for your school.')}
          </p>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-primary add-button" 
            onClick={handleAddDepartment}
          >
            <FaPlus />
            {t('departments.addDepartment', 'Add Department')}
          </button>
        </div>
      </div>

      <div className="search-container">
        <FaSearch className="search-icon" />
        <input
          type="text"
          placeholder={t('departments.searchPlaceholder', 'Search departments...')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>

      {filteredDepartments.length === 0 ? (
        <div className="no-data-container">
          <FaBuilding className="no-data-icon" />
          <p>
            {searchTerm 
              ? t('departments.noSearchResults', 'No departments found matching your search.')
              : t('departments.noDepartments', 'No departments have been created yet.')}
          </p>
          {!searchTerm && (
            <button 
              className="btn btn-primary" 
              onClick={handleAddDepartment}
            >
              {t('departments.createFirst', 'Create your first department')}
            </button>
          )}
        </div>
      ) : (
        <div className="departments-table-container">
          <table className="departments-table">
            <thead>
              <tr>
                <th>{t('departments.name', 'Name')}</th>
                <th>{t('departments.description', 'Description')}</th>
                <th>{t('departments.teacherCount', 'Teachers')}</th>
                <th>{t('departments.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredDepartments.map((department) => (
                <tr key={department.id}>
                  <td className="department-name">{department.name}</td>
                  <td className="department-description">{department.description || '-'}</td>
                  <td className="department-teacher-count">{department.teacherCount || 0}</td>
                  <td className="department-actions">
                    <button 
                      className="action-button edit-button" 
                      onClick={() => handleEditDepartment(department)}
                      title={t('common.edit', 'Edit')}
                    >
                      <FaEdit />
                    </button>
                    <button 
                      className="action-button delete-button" 
                      onClick={() => handleDeleteDepartment(department)}
                      title={t('common.delete', 'Delete')}
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Department Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>{t('departments.addDepartment', 'Add Department')}</h2>
            </div>
            <form onSubmit={handleSubmitAdd}>
              <div className="modal-body">
                {formError && (
                  <div className="form-error">
                    <FaExclamationTriangle />
                    <span>{formError}</span>
                  </div>
                )}
                {success && (
                  <div className="form-success">
                    <FaCheck />
                    <span>{success}</span>
                  </div>
                )}
                <div className="form-group">
                  <label htmlFor="name">{t('departments.name', 'Name')}*</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder={t('departments.namePlaceholder', 'Enter department name')}
                    disabled={isSubmitting}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="description">{t('departments.description', 'Description')}</label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder={t('departments.descriptionPlaceholder', 'Enter department description (optional)')}
                    disabled={isSubmitting}
                    rows={3}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowAddModal(false)}
                  disabled={isSubmitting}
                >
                  {t('common.cancel', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <FaSpinner className="spinner" />
                      {t('common.saving', 'Saving...')}
                    </>
                  ) : (
                    t('common.save', 'Save')
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Department Modal */}
      {showEditModal && selectedDepartment && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>{t('departments.editDepartment', 'Edit Department')}</h2>
            </div>
            <form onSubmit={handleSubmitEdit}>
              <div className="modal-body">
                {formError && (
                  <div className="form-error">
                    <FaExclamationTriangle />
                    <span>{formError}</span>
                  </div>
                )}
                {success && (
                  <div className="form-success">
                    <FaCheck />
                    <span>{success}</span>
                  </div>
                )}
                <div className="form-group">
                  <label htmlFor="edit-name">{t('departments.name', 'Name')}*</label>
                  <input
                    type="text"
                    id="edit-name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder={t('departments.namePlaceholder', 'Enter department name')}
                    disabled={isSubmitting}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="edit-description">{t('departments.description', 'Description')}</label>
                  <textarea
                    id="edit-description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder={t('departments.descriptionPlaceholder', 'Enter department description (optional)')}
                    disabled={isSubmitting}
                    rows={3}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowEditModal(false)}
                  disabled={isSubmitting}
                >
                  {t('common.cancel', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <FaSpinner className="spinner" />
                      {t('common.saving', 'Saving...')}
                    </>
                  ) : (
                    t('common.save', 'Save')
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Department Modal */}
      {showDeleteModal && selectedDepartment && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>{t('departments.deleteDepartment', 'Delete Department')}</h2>
            </div>
            <div className="modal-body">
              {formError && (
                <div className="form-error">
                  <FaExclamationTriangle />
                  <span>{formError}</span>
                </div>
              )}
              {success && (
                <div className="form-success">
                  <FaCheck />
                  <span>{success}</span>
                </div>
              )}
              <p className="confirmation-message">
                {t('departments.deleteConfirmation', 'Are you sure you want to delete the department "{{name}}"? This action cannot be undone.', {
                  name: selectedDepartment.name
                })}
              </p>
              {selectedDepartment.teacherCount > 0 && (
                <div className="warning-message">
                  <FaExclamationTriangle />
                  <span>
                    {t('departments.deleteWarning', 'This department has {{count}} teachers assigned to it. Deleting it will remove the department assignment from these teachers.', {
                      count: selectedDepartment.teacherCount
                    })}
                  </span>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowDeleteModal(false)}
                disabled={isSubmitting}
              >
                {t('common.cancel', 'Cancel')}
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <FaSpinner className="spinner" />
                    {t('common.deleting', 'Deleting...')}
                  </>
                ) : (
                  t('common.delete', 'Delete')
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Departments;
