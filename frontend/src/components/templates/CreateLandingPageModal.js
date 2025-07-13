import React, {useState, useEffect, useCallback} from 'react';
import api from '../../utils/api';
import './CreateLandingPageModal.css';

const CreateLandingPageModal = ({ template, onClose, onLandingPageCreated }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    courseId: '',
    customDomain: ''
  });
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [courseLoading, setCourseLoading] = useState(true);
  const [error, setError] = useState('');
  const [slug, setSlug] = useState('');

  
const fetchCourses = useCallback(async () => {
      try {
        setCourseLoading(true);
        
        const response = await api.get('/courses');
        setCourses(response.data);
        
        setCourseLoading(false);
      } catch (err) {
        console.error('Error fetching courses:', err);
        setCourseLoading(false);
      }
    }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  // Generate slug from title
  useEffect(() => {
    if (formData.title) {
      const generatedSlug = formData.title
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
      
      setSlug(generatedSlug);
    } else {
      setSlug('');
    }
  }, [formData.title]);

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Create landing page
  const createLandingPage = async (e) => {
    e.preventDefault();
    
    if (!formData.title) {
      setError('Title is required');
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      
      const data = {
        title: formData.title,
        description: formData.description,
        templateId: template._id
      };
      
      if (formData.courseId) {
        data.courseId = formData.courseId;
      }
      
      if (formData.customDomain) {
        data.customDomain = formData.customDomain;
      }
      
      const response = await axios.post('/api/landing-pages', data);
      
      if (onLandingPageCreated) {
        onLandingPageCreated(response.data.landingPage);
      }
      
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create landing page');
      setLoading(false);
    }
  };

  return (
    <div className="create-landing-page-modal">
      <div className="modal-content">
        <div className="modal-header">
          <h3>Create Landing Page</h3>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>
        
        <div className="modal-body">
          <div className="create-form-container">
            <div className="template-info">
              <img 
                src={template.thumbnail} 
                alt={template.name} 
                className="template-thumbnail"
              />
              <div className="template-details">
                <h4>Selected Template: {template.name}</h4>
                <p>{template.description}</p>
              </div>
            </div>
            
            {error && <div className="alert alert-danger">{error}</div>}
            
            <form onSubmit={createLandingPage} className="create-form">
              <div className="form-group">
                <label htmlFor="title">Page Title *</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="form-control"
                  placeholder="Enter a title for your landing page"
                  required
                />
              </div>
              
              {slug && (
                <div className="form-group">
                  <label>Page URL</label>
                  <div className="slug-preview">
                    <span className="domain-part">yourdomain.com/</span>
                    <span className="slug-part">{slug}</span>
                  </div>
                </div>
              )}
              
              <div className="form-group">
                <label htmlFor="description">Description (optional)</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="form-control"
                  placeholder="Enter a description for your landing page"
                  rows="3"
                ></textarea>
              </div>
              
              <div className="form-group">
                <label htmlFor="courseId">Associated Course (optional)</label>
                {courseLoading ? (
                  <div className="course-loading">Loading courses...</div>
                ) : (
                  <select
                    id="courseId"
                    name="courseId"
                    value={formData.courseId}
                    onChange={handleInputChange}
                    className="form-control"
                  >
                    <option value="">None</option>
                    {courses.map(course => (
                      <option key={course._id} value={course._id}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                )}
                <small className="form-text text-muted">
                  Linking a course will automatically include its details on the landing page.
                </small>
              </div>
              
              <div className="form-group">
                <label htmlFor="customDomain">Custom Domain (optional)</label>
                <input
                  type="text"
                  id="customDomain"
                  name="customDomain"
                  value={formData.customDomain}
                  onChange={handleInputChange}
                  className="form-control"
                  placeholder="e.g., landing.yourdomain.com"
                />
                <small className="form-text text-muted">
                  You'll need to configure DNS settings for your domain separately.
                </small>
              </div>
              
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={onClose}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading || !formData.title}
                >
                  {loading ? 'Creating...' : 'Create Landing Page'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateLandingPageModal;
