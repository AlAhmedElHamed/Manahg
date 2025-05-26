import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaUpload, FaFileAlt, FaFilePdf, FaFileImage, FaFileVideo, 
  FaFileAudio, FaFileArchive, FaFilePowerpoint, FaFileExcel, 
  FaFileWord, FaPlus, FaTimes, FaGlobe, FaLock, FaUsers,
  FaUser, FaCalendarAlt, FaTag, FaInfoCircle
} from 'react-icons/fa';
import './resources.css';

const TeacherResourceSharing = () => {
  const { t } = useTranslation();
  const [resources, setResources] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [resourceForm, setResourceForm] = useState({
    title: '',
    description: '',
    category: 'Lesson Plans',
    tags: [],
    access: 'all', // 'all', 'teachers', 'specific'
    specificUsers: []
  });
  const [tagInput, setTagInput] = useState('');
  const [users, setUsers] = useState([]);
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);
  const fileInputRef = useRef(null);
  const tagInputRef = useRef(null);

  useEffect(() => {
    // Load mock resources and users
    const mockResources = generateMockResources();
    const mockUsers = generateMockUsers();
    setResources(mockResources);
    setUsers(mockUsers);
    setFilteredUsers(mockUsers);
  }, []);

  useEffect(() => {
    // Filter users based on search term
    if (userSearchTerm) {
      const filtered = users.filter(user => 
        user.name.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(userSearchTerm.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else {
      setFilteredUsers(users);
    }
  }, [userSearchTerm, users]);

  const generateMockResources = () => {
    const resourceTypes = ['document', 'pdf', 'image', 'video', 'audio', 'presentation', 'spreadsheet', 'word'];
    const categories = ['Lesson Plans', 'Worksheets', 'Presentations', 'Assessments', 'Reference Materials'];
    
    return Array.from({ length: 5 }, (_, i) => {
      const type = resourceTypes[Math.floor(Math.random() * resourceTypes.length)];
      const category = categories[Math.floor(Math.random() * categories.length)];
      const now = new Date();
      const pastDate = new Date(now.setDate(now.getDate() - Math.floor(Math.random() * 30)));
      
      return {
        id: `my-resource-${i + 1}`,
        title: getResourceTitle(category, type, i),
        description: getResourceDescription(category),
        type,
        category,
        thumbnail: `https://picsum.photos/seed/myresource${i + 1}/300/200`,
        fileSize: Math.floor(Math.random() * 10000) / 1000 + 0.1, // in MB
        uploadDate: pastDate.toISOString(),
        downloads: Math.floor(Math.random() * 50),
        views: Math.floor(Math.random() * 100),
        shares: Math.floor(Math.random() * 20),
        tags: getResourceTags(category, type),
        access: ['all', 'teachers', 'specific'][Math.floor(Math.random() * 3)],
        specificUsers: []
      };
    });
  };

  const generateMockUsers = () => {
    const roles = ['Teacher', 'Administrator', 'Teaching Assistant'];
    
    return Array.from({ length: 15 }, (_, i) => ({
      id: `user-${i + 1}`,
      name: getRandomName(),
      email: getRandomEmail(),
      avatar: `https://picsum.photos/seed/user${i + 1}/100`,
      role: roles[Math.floor(Math.random() * roles.length)]
    }));
  };

  const getRandomName = () => {
    const firstNames = [
      'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 
      'William', 'Elizabeth', 'David', 'Susan', 'Richard', 'Jessica', 'Joseph', 'Sarah'
    ];
    
    const lastNames = [
      'Smith', 'Johnson', 'Williams', 'Jones', 'Brown', 'Davis', 'Miller', 'Wilson', 
      'Moore', 'Taylor', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris', 'Martin'
    ];
    
    return `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
  };

  const getRandomEmail = () => {
    const domains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'example.com', 'school.edu'];
    const name = getRandomName().toLowerCase().replace(' ', '.') + Math.floor(Math.random() * 100);
    return `${name}@${domains[Math.floor(Math.random() * domains.length)]}`;
  };

  const getResourceTitle = (category, type, index) => {
    const titles = {
      'Lesson Plans': [
        'Weekly Math Lesson Plan',
        'Science Experiment Guide',
        'History Timeline Activity',
        'Language Arts Comprehension Plan',
        'Art Project Instructions'
      ],
      'Worksheets': [
        'Algebra Practice Problems',
        'Grammar Exercises',
        'Geography Map Quiz',
        'Chemistry Formulas Worksheet',
        'Vocabulary Building Exercise'
      ],
      'Presentations': [
        'Introduction to Photosynthesis',
        'World War II Overview',
        'Literary Devices Explained',
        'Geometry Concepts Slideshow',
        'Renewable Energy Sources'
      ],
      'Assessments': [
        'Mid-Term Exam Template',
        'Reading Comprehension Test',
        'Physics Problem Set',
        'History Quiz Questions',
        'Language Proficiency Assessment'
      ],
      'Reference Materials': [
        'Periodic Table Guide',
        'Grammar Rules Handbook',
        'Mathematical Formulas Reference',
        'Historical Dates Cheatsheet',
        'Scientific Method Explanation'
      ]
    };
    
    const categoryTitles = titles[category] || titles['Reference Materials'];
    const titleIndex = index % categoryTitles.length;
    
    return `${categoryTitles[titleIndex]} ${index + 1}`;
  };

  const getResourceDescription = (category) => {
    const descriptions = {
      'Lesson Plans': 'Comprehensive lesson plan with objectives, activities, and assessment strategies for effective classroom instruction.',
      'Worksheets': 'Printable worksheet with exercises and problems for student practice and skill reinforcement.',
      'Presentations': 'Engaging slideshow presentation with visual aids and key information for classroom instruction.',
      'Assessments': 'Evaluation tool designed to measure student understanding and knowledge of the subject matter.',
      'Reference Materials': 'Comprehensive reference guide providing essential information and explanations on the topic.'
    };
    
    return descriptions[category] || 'Educational resource for classroom use and student learning.';
  };

  const getResourceTags = (category, type) => {
    const allTags = [
      'elementary', 'middle school', 'high school', 'math', 'science', 'history',
      'language arts', 'art', 'music', 'physical education', 'computer science',
      'printable', 'interactive', 'homework', 'project', 'group activity',
      'assessment', 'curriculum', 'standards-aligned', 'differentiated instruction'
    ];
    
    // Always include category and type as tags
    const tags = [category.toLowerCase(), type];
    
    // Add 2-4 random tags
    const tagCount = Math.floor(Math.random() * 3) + 2;
    while (tags.length < tagCount + 2) {
      const randomTag = allTags[Math.floor(Math.random() * allTags.length)];
      if (!tags.includes(randomTag)) {
        tags.push(randomTag);
      }
    }
    
    return tags;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleFileSelect = (file) => {
    setSelectedFile(file);
    
    // Auto-fill title based on filename
    const fileName = file.name.split('.')[0].replace(/[_-]/g, ' ');
    const title = fileName.replace(/\b\w/g, l => l.toUpperCase()); // Capitalize first letter of each word
    
    setResourceForm(prev => ({
      ...prev,
      title
    }));
    
    setShowUploadForm(true);
  };

  const handleBrowseClick = () => {
    fileInputRef.current.click();
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setResourceForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAccessChange = (access) => {
    setResourceForm(prev => ({
      ...prev,
      access
    }));
  };

  const handleTagInputChange = (e) => {
    setTagInput(e.target.value);
  };

  const handleTagInputKeyDown = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      addTag(tagInput.trim());
    }
  };

  const addTag = (tag) => {
    if (tag && !resourceForm.tags.includes(tag)) {
      setResourceForm(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }));
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove) => {
    setResourceForm(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleUserSearchChange = (e) => {
    setUserSearchTerm(e.target.value);
  };

  const toggleUserSelection = (userId) => {
    setResourceForm(prev => {
      const specificUsers = [...prev.specificUsers];
      const index = specificUsers.indexOf(userId);
      
      if (index === -1) {
        specificUsers.push(userId);
      } else {
        specificUsers.splice(index, 1);
      }
      
      return {
        ...prev,
        specificUsers
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // In a real application, this would upload the file and save the resource
    const fileType = selectedFile.type.split('/')[1] || 'document';
    const fileSize = selectedFile.size / (1024 * 1024); // Convert to MB
    
    const newResource = {
      id: `my-resource-${Date.now()}`,
      title: resourceForm.title,
      description: resourceForm.description,
      type: fileType,
      category: resourceForm.category,
      thumbnail: URL.createObjectURL(selectedFile),
      fileSize,
      uploadDate: new Date().toISOString(),
      downloads: 0,
      views: 0,
      shares: 0,
      tags: resourceForm.tags,
      access: resourceForm.access,
      specificUsers: resourceForm.specificUsers
    };
    
    setResources([newResource, ...resources]);
    resetForm();
    
    alert(t('Resource uploaded successfully!'));
  };

  const resetForm = () => {
    setSelectedFile(null);
    setShowUploadForm(false);
    setResourceForm({
      title: '',
      description: '',
      category: 'Lesson Plans',
      tags: [],
      access: 'all',
      specificUsers: []
    });
    setTagInput('');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const formatFileSize = (sizeInMB) => {
    if (sizeInMB < 1) {
      return `${Math.round(sizeInMB * 1000)} KB`;
    }
    return `${sizeInMB.toFixed(1)} MB`;
  };

  const getResourceTypeIcon = (type) => {
    switch (type) {
      case 'document':
        return <FaFileAlt />;
      case 'pdf':
        return <FaFilePdf />;
      case 'image':
        return <FaFileImage />;
      case 'video':
        return <FaFileVideo />;
      case 'audio':
        return <FaFileAudio />;
      case 'archive':
        return <FaFileArchive />;
      case 'presentation':
        return <FaFilePowerpoint />;
      case 'spreadsheet':
        return <FaFileExcel />;
      case 'word':
        return <FaFileWord />;
      default:
        return <FaFileAlt />;
    }
  };

  const getAccessIcon = (access) => {
    switch (access) {
      case 'all':
        return <FaGlobe />;
      case 'teachers':
        return <FaUsers />;
      case 'specific':
        return <FaLock />;
      default:
        return <FaGlobe />;
    }
  };

  return (
    <div className="resources-container">
      <div className="page-header">
        <h1 className="page-title">{t('Teacher Resource Sharing')}</h1>
        <p className="page-description">
          {t('Upload and share educational resources with other teachers and students.')}
        </p>
      </div>

      <div 
        className={`upload-area ${isDragging ? 'dragging' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleBrowseClick}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          style={{ display: 'none' }} 
          onChange={handleFileInputChange}
        />
        <FaUpload className="upload-icon" />
        <h3 className="upload-text">{t('Drag & Drop Files Here')}</h3>
        <p className="upload-subtext">{t('or click to browse your files')}</p>
      </div>

      {showUploadForm && selectedFile && (
        <div className="upload-form-container">
          <h2 className="section-title">{t('Resource Details')}</h2>
          
          <form className="upload-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">{t('Title')}:</label>
              <input 
                type="text" 
                className="form-control"
                name="title"
                value={resourceForm.title}
                onChange={handleInputChange}
                placeholder={t('Enter resource title')}
                required
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">{t('Description')}:</label>
              <textarea 
                className="form-control"
                name="description"
                value={resourceForm.description}
                onChange={handleInputChange}
                placeholder={t('Enter resource description')}
                rows="3"
              ></textarea>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">{t('Category')}:</label>
                <select 
                  className="form-control"
                  name="category"
                  value={resourceForm.category}
                  onChange={handleInputChange}
                >
                  <option value="Lesson Plans">{t('Lesson Plans')}</option>
                  <option value="Worksheets">{t('Worksheets')}</option>
                  <option value="Presentations">{t('Presentations')}</option>
                  <option value="Assessments">{t('Assessments')}</option>
                  <option value="Reference Materials">{t('Reference Materials')}</option>
                  <option value="Media Resources">{t('Media Resources')}</option>
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">{t('File')}:</label>
                <div className="selected-file">
                  <span className="file-name">{selectedFile.name}</span>
                  <span className="file-size">({formatFileSize(selectedFile.size / (1024 * 1024))})</span>
                </div>
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">{t('Tags')}:</label>
              <div className="tags-input-container">
                {resourceForm.tags.map((tag, index) => (
                  <div key={index} className="tag-item">
                    {tag}
                    <span className="tag-close" onClick={() => removeTag(tag)}>
                      <FaTimes />
                    </span>
                  </div>
                ))}
                <input 
                  type="text" 
                  className="tags-input"
                  value={tagInput}
                  onChange={handleTagInputChange}
                  onKeyDown={handleTagInputKeyDown}
                  placeholder={resourceForm.tags.length === 0 ? t('Enter tags...') : ''}
                  ref={tagInputRef}
                />
              </div>
              <small className="form-text text-muted">
                {t('Press Enter to add a tag')}
              </small>
            </div>
            
            <div className="form-group">
              <label className="form-label">{t('Access Control')}:</label>
              <div className="access-options">
                <div 
                  className={`access-option ${resourceForm.access === 'all' ? 'selected' : ''}`}
                  onClick={() => handleAccessChange('all')}
                >
                  <div className="access-option-header">
                    <FaGlobe className="icon" />
                    <h4 className="access-option-title">{t('All School Members')}</h4>
                  </div>
                  <p className="access-option-description">
                    {t('Share with all teachers and students in the school.')}
                  </p>
                </div>
                
                <div 
                  className={`access-option ${resourceForm.access === 'teachers' ? 'selected' : ''}`}
                  onClick={() => handleAccessChange('teachers')}
                >
                  <div className="access-option-header">
                    <FaUsers className="icon" />
                    <h4 className="access-option-title">{t('Teachers Only')}</h4>
                  </div>
                  <p className="access-option-description">
                    {t('Share with all teachers in the school, but not students.')}
                  </p>
                </div>
                
                <div 
                  className={`access-option ${resourceForm.access === 'specific' ? 'selected' : ''}`}
                  onClick={() => handleAccessChange('specific')}
                >
                  <div className="access-option-header">
                    <FaLock className="icon" />
                    <h4 className="access-option-title">{t('Specific Users')}</h4>
                  </div>
                  <p className="access-option-description">
                    {t('Share with specific teachers or students only.')}
                  </p>
                </div>
              </div>
              
              {resourceForm.access === 'specific' && (
                <div className="specific-users-container">
                  <div className="form-group">
                    <label className="form-label">{t('Search Users')}:</label>
                    <input 
                      type="text" 
                      className="form-control"
                      value={userSearchTerm}
                      onChange={handleUserSearchChange}
                      placeholder={t('Search by name, email, or role')}
                    />
                  </div>
                  
                  <div className="users-list">
                    {filteredUsers.length > 0 ? (
                      filteredUsers.map(user => (
                        <div key={user.id} className="user-item">
                          <div className="user-avatar">
                            <img src={user.avatar} alt={user.name} />
                          </div>
                          <div className="user-name">{user.name}</div>
                          <div className="user-role">{user.role}</div>
                          <input 
                            type="checkbox" 
                            className="user-checkbox"
                            checked={resourceForm.specificUsers.includes(user.id)}
                            onChange={() => toggleUserSelection(user.id)}
                          />
                        </div>
                      ))
                    ) : (
                      <div className="no-users">
                        <FaInfoCircle className="icon" />
                        <p>{t('No users found matching your search.')}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            <div className="form-actions">
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={resetForm}
              >
                {t('Cancel')}
              </button>
              <button 
                type="submit" 
                className="btn btn-primary"
              >
                <FaUpload className="icon" /> {t('Upload Resource')}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="my-resources">
        <h2 className="section-title">{t('My Shared Resources')}</h2>
        
        {resources.length > 0 ? (
          <div className="resources-list">
            {resources.map(resource => (
              <div key={resource.id} className="resource-list-item">
                <div className="resource-list-thumbnail">
                  <img src={resource.thumbnail} alt={resource.title} />
                  <div className="resource-type-icon">
                    {getResourceTypeIcon(resource.type)}
                  </div>
                </div>
                <div className="resource-list-content">
                  <div className="resource-list-header">
                    <div className="resource-list-title-container">
                      <h3 className="resource-list-title">{resource.title}</h3>
                      <div className="resource-list-meta">
                        <div className="resource-date">
                          <FaCalendarAlt className="icon" />
                          <span>{formatDate(resource.uploadDate)}</span>
                        </div>
                        <div className="resource-category">
                          <FaTag className="icon" />
                          <span>{resource.category}</span>
                        </div>
                        <div className="resource-access">
                          {getAccessIcon(resource.access)}
                          <span>
                            {resource.access === 'all' && t('All School Members')}
                            {resource.access === 'teachers' && t('Teachers Only')}
                            {resource.access === 'specific' && t('Specific Users')}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="resource-list-description">{resource.description}</p>
                  <div className="resource-tags">
                    {resource.tags.map((tag, index) => (
                      <span key={index} className="resource-tag">{tag}</span>
                    ))}
                  </div>
                  <div className="resource-list-footer">
                    <div className="resource-list-stats">
                      <div className="stat-item">
                        <span>{resource.downloads} {t('downloads')}</span>
                      </div>
                      <div className="stat-item">
                        <span>{resource.views} {t('views')}</span>
                      </div>
                    </div>
                    <div className="resource-list-actions">
                      <button className="btn btn-outline">
                        {t('Edit')}
                      </button>
                      <button className="btn btn-outline">
                        {t('Share')}
                      </button>
                      <button className="btn btn-danger">
                        {t('Delete')}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-resources">
            <FaInfoCircle className="icon" />
            <p>{t('You haven\'t shared any resources yet.')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherResourceSharing;
