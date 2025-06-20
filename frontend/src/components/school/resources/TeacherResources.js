import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaFile, FaPlus, FaEdit, FaTrash, FaSearch, 
  FaSpinner, FaExclamationTriangle, FaCheck, 
  FaDownload, FaFilter, FaSort, FaUpload
} from 'react-icons/fa';
import { 
  getTeacherResources, 
  uploadTeacherResource,
  deleteTeacherResource,
  updateTeacherResource
} from '../../../services/schoolService';
import './resources.css';

const TeacherResources = () => {
  const { t } = useTranslation('resources');
  const [resources, setResources] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('uploadedAt');
  const [sortDirection, setSortDirection] = useState('desc');
  
  // Modal states
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  
  // Form states
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'document',
    isPublic: false
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getTeacherResources();
      setResources(data || []);
    } catch (err) {
      console.error('Error fetching teacher resources:', err);
      setError(t('resources.fetchError', 'Failed to load teacher resources'));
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

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: checked
    }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmitUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setFormError(t('resources.noFileError', 'Please select a file to upload'));
      return;
    }

    setIsSubmitting(true);
    setFormError(null);
    setSuccess(null);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('file', selectedFile);
      formDataToSend.append('name', formData.name);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('type', formData.type);
      formDataToSend.append('isPublic', formData.isPublic);

      await uploadTeacherResource(formDataToSend);
      
      setSuccess(t('resources.uploadSuccess', 'Resource uploaded successfully'));
      setShowUploadModal(false);
      fetchResources();
    } catch (err) {
      console.error('Error uploading resource:', err);
      setFormError(t('resources.uploadError', 'Failed to upload resource. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitEdit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    setSuccess(null);

    try {
      await updateTeacherResource(selectedResource.id, formData);
      
      setSuccess(t('resources.updateSuccess', 'Resource updated successfully'));
      setShowEditModal(false);
      fetchResources();
    } catch (err) {
      console.error('Error updating resource:', err);
      setFormError(t('resources.updateError', 'Failed to update resource. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    setIsSubmitting(true);
    setFormError(null);
    setSuccess(null);

    try {
      await deleteTeacherResource(selectedResource.id);
      
      setSuccess(t('resources.deleteSuccess', 'Resource deleted successfully'));
      setShowDeleteModal(false);
      fetchResources();
    } catch (err) {
      console.error('Error deleting resource:', err);
      setFormError(t('resources.deleteError', 'Failed to delete resource. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDirection('asc');
    }
  };

  const handleAddResource = () => {
    setFormData({
      name: '',
      description: '',
      type: 'document',
      isPublic: false
    });
    setSelectedFile(null);
    setFormError(null);
    setShowUploadModal(true);
  };

  const handleEditResource = (resource) => {
    setSelectedResource(resource);
    setFormData({
      name: resource.name,
      description: resource.description || '',
      type: resource.type,
      isPublic: resource.isPublic
    });
    setFormError(null);
    setShowEditModal(true);
  };

  const handleDeleteResource = (resource) => {
    setSelectedResource(resource);
    setShowDeleteModal(true);
  };

  // Filter and sort resources
  const filteredAndSortedResources = resources
    .filter(resource => {
      const matchesSearch = 
        resource.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (resource.description && resource.description.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesType = filterType === 'all' || resource.type === filterType;
      
      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'type':
          comparison = a.type.localeCompare(b.type);
          break;
        case 'size':
          comparison = a.size - b.size;
          break;
        case 'uploadedAt':
        default:
          comparison = new Date(a.uploadedAt) - new Date(b.uploadedAt);
          break;
      }
      
      return sortDirection === 'asc' ? comparison : -comparison;
    });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getResourceIcon = (type) => {
    switch (type) {
      case 'document':
        return <FaFile className="resource-type-icon document" />;
      case 'image':
        return <FaFile className="resource-type-icon image" />;
      case 'video':
        return <FaFile className="resource-type-icon video" />;
      case 'audio':
        return <FaFile className="resource-type-icon audio" />;
      default:
        return <FaFile className="resource-type-icon" />;
    }
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <FaSpinner className="loading-spinner" />
        <p>{t('resources.loading', 'Loading teacher resources...')}</p>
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
          onClick={fetchResources}
        >
          {t('common.retry', 'Retry')}
        </button>
      </div>
    );
  }

  return (
    <div className="teacher-resources-container">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">
            <FaFile className="header-icon" />
            {t('resources.title', 'Teacher Resources')}
          </h1>
          <p className="page-description">
            {t('resources.description', 'Manage and share teaching resources across your school.')}
          </p>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-primary add-button" 
            onClick={handleAddResource}
          >
            <FaPlus />
            {t('resources.addResource', 'Add Resource')}
          </button>
        </div>
      </div>

      {success && (
        <div className="success-message">
          <FaCheck className="success-icon" />
          <span>{success}</span>
        </div>
      )}

      <div className="filters-container">
        <div className="search-container">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder={t('resources.searchPlaceholder', 'Search resources...')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-container">
          <FaFilter className="filter-icon" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="type-filter"
          >
            <option value="all">{t('resources.allTypes', 'All Types')}</option>
            <option value="document">{t('resources.document', 'Document')}</option>
            <option value="image">{t('resources.image', 'Image')}</option>
            <option value="video">{t('resources.video', 'Video')}</option>
            <option value="audio">{t('resources.audio', 'Audio')}</option>
          </select>
        </div>
        <button 
          className="btn btn-secondary refresh-button" 
          onClick={fetchResources}
          disabled={isLoading}
        >
          {isLoading ? <FaSpinner className="spinner" /> : t('common.refresh', 'Refresh')}
        </button>
      </div>

      {filteredAndSortedResources.length === 0 ? (
        <div className="no-data-container">
          <FaFile className="no-data-icon" />
          <p>
            {searchTerm || filterType !== 'all'
              ? t('resources.noSearchResults', 'No resources found matching your search criteria.')
              : t('resources.noResources', 'No resources have been uploaded yet.')}
          </p>
          {!searchTerm && filterType === 'all' && (
            <button 
              className="btn btn-primary" 
              onClick={handleAddResource}
            >
              {t('resources.uploadFirst', 'Upload your first resource')}
            </button>
          )}
        </div>
      ) : (
        <div className="resources-table-container">
          <table className="resources-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('name')}>
                  {t('resources.name', 'Name')}
                  {sortBy === 'name' && (
                    <FaSort className={`sort-icon ${sortDirection}`} />
                  )}
                </th>
                <th onClick={() => handleSort('type')}>
                  {t('resources.type', 'Type')}
                  {sortBy === 'type' && (
                    <FaSort className={`sort-icon ${sortDirection}`} />
                  )}
                </th>
                <th onClick={() => handleSort('size')}>
                  {t('resources.size', 'Size')}
                  {sortBy === 'size' && (
                    <FaSort className={`sort-icon ${sortDirection}`} />
                  )}
                </th>
                <th onClick={() => handleSort('uploadedAt')}>
                  {t('resources.uploaded', 'Uploaded')}
                  {sortBy === 'uploadedAt' && (
                    <FaSort className={`sort-icon ${sortDirection}`} />
                  )}
                </th>
                <th>{t('resources.visibility', 'Visibility')}</th>
                <th>{t('resources.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedResources.map((resource) => (
                <tr key={resource.id}>
                  <td className="resource-name">
                    {getResourceIcon(resource.type)}
                    {resource.name}
                  </td>
                  <td className="resource-type">{t(`resources.${resource.type}`, resource.type)}</td>
                  <td className="resource-size">{formatFileSize(resource.size)}</td>
                  <td className="resource-date">{formatDate(resource.uploadedAt)}</td>
                  <td className="resource-visibility">
                    <span className={`visibility-badge ${resource.isPublic ? 'public' : 'private'}`}>
                      {resource.isPublic 
                        ? t('resources.public', 'Public') 
                        : t('resources.private', 'Private')}
                    </span>
                  </td>
                  <td className="resource-actions">
                    <a 
                      href={resource.url} 
                      className="action-button download-button"
                      download
                      title={t('resources.download', 'Download')}
                    >
                      <FaDownload />
                    </a>
                    <button 
                      className="action-button edit-button" 
                      onClick={() => handleEditResource(resource)}
                      title={t('common.edit', 'Edit')}
                    >
                      <FaEdit />
                    </button>
                    <button 
                      className="action-button delete-button" 
                      onClick={() => handleDeleteResource(resource)}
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

      {/* Upload Resource Modal */}
      {showUploadModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>{t('resources.addResource', 'Add Resource')}</h2>
            </div>
            <form onSubmit={handleSubmitUpload}>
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
                  <label htmlFor="name">{t('resources.name', 'Name')}*</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder={t('resources.namePlaceholder', 'Enter resource name')}
                    disabled={isSubmitting}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="description">{t('resources.description', 'Description')}</label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder={t('resources.descriptionPlaceholder', 'Enter resource description (optional)')}
                    disabled={isSubmitting}
                    rows={3}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="type">{t('resources.type', 'Type')}*</label>
                  <select
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    disabled={isSubmitting}
                    required
                  >
                    <option value="document">{t('resources.document', 'Document')}</option>
                    <option value="image">{t('resources.image', 'Image')}</option>
                    <option value="video">{t('resources.video', 'Video')}</option>
                    <option value="audio">{t('resources.audio', 'Audio')}</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="file">{t('resources.file', 'File')}*</label>
                  <div className="file-upload-container">
                    <input
                      type="file"
                      id="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      disabled={isSubmitting}
                      className="file-input"
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-secondary file-button"
                      onClick={() => fileInputRef.current.click()}
                      disabled={isSubmitting}
                    >
                      <FaUpload />
                      {t('resources.selectFile', 'Select File')}
                    </button>
                    {selectedFile && (
                      <div className="selected-file">
                        <FaFile className="file-icon" />
                        <span className="file-name">{selectedFile.name}</span>
                        <span className="file-size">({formatFileSize(selectedFile.size)})</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="form-group checkbox-group">
                  <input
                    type="checkbox"
                    id="isPublic"
                    name="isPublic"
                    checked={formData.isPublic}
                    onChange={handleCheckboxChange}
                    disabled={isSubmitting}
                  />
                  <label htmlFor="isPublic">
                    {t('resources.makePublic', 'Make this resource public to all teachers')}
                  </label>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowUploadModal(false)}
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
                      {t('resources.uploading', 'Uploading...')}
                    </>
                  ) : (
                    t('resources.upload', 'Upload')
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Resource Modal */}
      {showEditModal && selectedResource && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>{t('resources.editResource', 'Edit Resource')}</h2>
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
                  <label htmlFor="edit-name">{t('resources.name', 'Name')}*</label>
                  <input
                    type="text"
                    id="edit-name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder={t('resources.namePlaceholder', 'Enter resource name')}
                    disabled={isSubmitting}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="edit-description">{t('resources.description', 'Description')}</label>
                  <textarea
                    id="edit-description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder={t('resources.descriptionPlaceholder', 'Enter resource description (optional)')}
                    disabled={isSubmitting}
                    rows={3}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="edit-type">{t('resources.type', 'Type')}*</label>
                  <select
                    id="edit-type"
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    disabled={isSubmitting}
                    required
                  >
                    <option value="document">{t('resources.document', 'Document')}</option>
                    <option value="image">{t('resources.image', 'Image')}</option>
                    <option value="video">{t('resources.video', 'Video')}</option>
                    <option value="audio">{t('resources.audio', 'Audio')}</option>
                  </select>
                </div>
                <div className="form-group checkbox-group">
                  <input
                    type="checkbox"
                    id="edit-isPublic"
                    name="isPublic"
                    checked={formData.isPublic}
                    onChange={handleCheckboxChange}
                    disabled={isSubmitting}
                  />
                  <label htmlFor="edit-isPublic">
                    {t('resources.makePublic', 'Make this resource public to all teachers')}
                  </label>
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

      {/* Delete Resource Modal */}
      {showDeleteModal && selectedResource && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>{t('resources.deleteResource', 'Delete Resource')}</h2>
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
                {t('resources.deleteConfirmation', 'Are you sure you want to delete the resource "{{name}}"? This action cannot be undone.', {
                  name: selectedResource.name
                })}
              </p>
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

export default TeacherResources;
