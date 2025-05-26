import React, {useState, useEffect, useCallback} from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import './CoursePreviewGenerator.css';

const CoursePreviewGenerator = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [expiresAt, setExpiresAt] = useState(null);
  const [previewSettings, setPreviewSettings] = useState({
    expirationDays: 7,
    allowComments: true,
    showPricing: true,
    accessibleLessons: 1
  });
  const [copied, setCopied] = useState(false);

  // Fetch course data
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/courses/${courseId}`);
        setCourse(response.data);
        
        // If preview is already enabled, set the preview URL
        if (response.data.previewEnabled && response.data.previewToken) {
          const url = `${window.location.origin}/course-preview/${response.data._id}/${response.data.previewToken}`;
          setPreviewUrl(url);
          setExpiresAt(new Date(response.data.previewExpiration));
          
          // Update preview settings from existing settings
          if (response.data.previewSettings) {
            setPreviewSettings({
              expirationDays: 7, // Default for new generation
              allowComments: response.data.previewSettings.allowComments,
              showPricing: response.data.previewSettings.showPricing,
              accessibleLessons: response.data.previewSettings.accessibleLessons
            });
          }
        }
      } catch (err) {
        setError('Failed to load course data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId]);

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPreviewSettings({
      ...previewSettings,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  // Generate preview link
  const handleGeneratePreview = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      
      const response = await axios.post(`/api/courses/${courseId}/preview`, previewSettings);
      
      setPreviewUrl(response.data.previewUrl);
      setExpiresAt(new Date(response.data.expiresAt));
      setSuccess('Preview link generated successfully!');
      
      // Update course data
      const updatedCourse = await axios.get(`/api/courses/${courseId}`);
      setCourse(updatedCourse.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate preview link');
    } finally {
      setLoading(false);
    }
  };

  // Disable preview
  const handleDisablePreview = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      
      await axios.delete(`/api/courses/${courseId}/preview`);
      
      setPreviewUrl('');
      setExpiresAt(null);
      setSuccess('Preview disabled successfully!');
      
      // Update course data
      const updatedCourse = await axios.get(`/api/courses/${courseId}`);
      setCourse(updatedCourse.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to disable preview');
    } finally {
      setLoading(false);
    }
  };

  // Copy preview link to clipboard
  const handleCopyLink = () => {
    navigator.clipboard.writeText(previewUrl);
    setCopied(true);
    
    // Reset copied state after 3 seconds
    setTimeout(() => {
      setCopied(false);
    }, 3000);
  };

  if (loading && !course) {
    return (
      <div className="course-preview-generator">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading course data...</p>
        </div>
      </div>
    );
  }

  if (error && !course) {
    return (
      <div className="course-preview-generator">
        <div className="error-message">
          <h3>Error</h3>
          <p>{error}</p>
          <Link to="/dashboard" className="btn btn-primary">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="course-preview-generator">
      <div className="preview-header">
        <h2>Course Preview Generator</h2>
        <p>Generate a preview link for your course to share with others before publishing.</p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="course-info">
        <h3>{course?.title}</h3>
        <p className="course-description">{course?.description}</p>
        
        <div className="course-meta">
          <div className="meta-item">
            <span className="meta-label">Price:</span>
            <span className="meta-value">${course?.price}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Category:</span>
            <span className="meta-value">{course?.category}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Lessons:</span>
            <span className="meta-value">{course?.lessons?.length || 0}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Status:</span>
            <span className={`status-badge ${course?.published ? 'published' : 'draft'}`}>
              {course?.published ? 'Published' : 'Draft'}
            </span>
          </div>
        </div>
      </div>

      {previewUrl ? (
        <div className="preview-active">
          <h3>Preview Link Active</h3>
          
          <div className="preview-link-container">
            <input 
              type="text" 
              value={previewUrl} 
              readOnly 
              className="preview-link-input"
            />
            <button 
              className="btn btn-copy" 
              onClick={handleCopyLink}
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          
          <div className="preview-details">
            <p>
              <strong>Expires:</strong> {expiresAt ? new Date(expiresAt).toLocaleString() : 'N/A'}
            </p>
            <p>
              <strong>Preview Settings:</strong>
            </p>
            <ul className="settings-list">
              <li>
                <span className="setting-label">Comments:</span>
                <span className="setting-value">{course?.previewSettings?.allowComments ? 'Enabled' : 'Disabled'}</span>
              </li>
              <li>
                <span className="setting-label">Show Pricing:</span>
                <span className="setting-value">{course?.previewSettings?.showPricing ? 'Yes' : 'No'}</span>
              </li>
              <li>
                <span className="setting-label">Accessible Lessons:</span>
                <span className="setting-value">{course?.previewSettings?.accessibleLessons || 1}</span>
              </li>
            </ul>
          </div>
          
          <div className="preview-actions">
            <a 
              href={previewUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn btn-primary"
            >
              View Preview
            </a>
            <button 
              className="btn btn-danger" 
              onClick={handleDisablePreview}
              disabled={loading}
            >
              {loading ? 'Disabling...' : 'Disable Preview'}
            </button>
          </div>
        </div>
      ) : (
        <div className="preview-form">
          <h3>Generate Preview Link</h3>
          
          <form onSubmit={handleGeneratePreview}>
            <div className="form-group">
              <label htmlFor="expirationDays">Expiration (days)</label>
              <input
                type="number"
                id="expirationDays"
                name="expirationDays"
                min="1"
                max="30"
                value={previewSettings.expirationDays}
                onChange={handleInputChange}
                required
              />
              <small className="form-text">Preview link will expire after this many days</small>
            </div>
            
            <div className="form-group">
              <label htmlFor="accessibleLessons">Accessible Lessons</label>
              <input
                type="number"
                id="accessibleLessons"
                name="accessibleLessons"
                min="1"
                max={course?.lessons?.length || 1}
                value={previewSettings.accessibleLessons}
                onChange={handleInputChange}
                required
              />
              <small className="form-text">Number of lessons that will be accessible in the preview</small>
            </div>
            
            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="showPricing"
                  checked={previewSettings.showPricing}
                  onChange={handleInputChange}
                />
                Show pricing information in preview
              </label>
            </div>
            
            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="allowComments"
                  checked={previewSettings.allowComments}
                  onChange={handleInputChange}
                />
                Allow comments on preview
              </label>
            </div>
            
            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={loading}
            >
              {loading ? 'Generating...' : 'Generate Preview Link'}
            </button>
          </form>
        </div>
      )}
      
      <div className="preview-footer">
        <Link to={`/courses/${courseId}/edit`} className="btn btn-outline">
          Back to Course Editor
        </Link>
      </div>
    </div>
  );
};

export default CoursePreviewGenerator;
