import React, {useState, useRef, useCallback} from 'react';
import axios from 'axios';
import './MediaUploader.css';

const MediaUploader = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [metadata, setMetadata] = useState({
    title: '',
    description: '',
    tags: ''
  });
  const fileInputRef = useRef(null);

  // Handle file selection
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Check file type
      const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/svg+xml',
        'image/webp',
        'video/mp4',
        'video/webm',
        'video/ogg',
        'audio/mpeg',
        'audio/ogg',
        'audio/wav',
        'audio/webm'
      ];
      
      if (!allowedTypes.includes(selectedFile.type)) {
        setError('Invalid file type. Please upload an image, video, or audio file.');
        return;
      }
      
      // Check file size (500MB max)
      if (selectedFile.size > 500 * 1024 * 1024) {
        setError('File is too large. Maximum size is 500MB.');
        return;
      }
      
      setFile(selectedFile);
      setMetadata({
        ...metadata,
        title: selectedFile.name
      });
      setError('');
    }
  };

  // Handle metadata change
  const handleMetadataChange = (e) => {
    const { name, value } = e.target;
    setMetadata({
      ...metadata,
      [name]: value
    });
  };

  // Upload file
  const uploadFile = async () => {
    if (!file) {
      setError('Please select a file to upload');
      return;
    }
    
    try {
      setUploading(true);
      setUploadProgress(0);
      
      const formData = new FormData();
      formData.append('media', file);
      
      // Add metadata
      if (metadata.title) formData.append('title', metadata.title);
      if (metadata.description) formData.append('description', metadata.description);
      if (metadata.tags) formData.append('tags', metadata.tags);
      
      // Create an axios instance with upload progress tracking
      const axiosInstance = axios.create();
      
      axiosInstance.defaults.onUploadProgress = (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(percentCompleted);
      };
      
      const response = await axiosInstance.post('/api/media/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Call the success callback
      if (onUploadSuccess) {
        onUploadSuccess(response.data.media);
      }
      
      // Reset form
      setFile(null);
      setMetadata({
        title: '',
        description: '',
        tags: ''
      });
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload file');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // Cancel upload
  const cancelUpload = () => {
    setFile(null);
    setMetadata({
      title: '',
      description: '',
      tags: ''
    });
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="media-uploader">
      <h3>Upload Media</h3>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <div className="form-group">
        <label>Select File</label>
        <input
          type="file"
          onChange={handleFileChange}
          ref={fileInputRef}
          disabled={uploading}
          accept="image/*,video/*,audio/*"
        />
      </div>
      
      {file && (
        <div className="file-preview">
          <p className="file-name">{file.name}</p>
          <p className="file-size">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
          
          {file.type.startsWith('image/') && (
            <div className="image-preview">
              <img src={URL.createObjectURL(file)} alt="Preview" />
            </div>
          )}
          
          {file.type.startsWith('video/') && (
            <div className="video-preview">
              <video controls>
                <source src={URL.createObjectURL(file)} type={file.type} />
                Your browser does not support the video tag.
              </video>
            </div>
          )}
          
          {file.type.startsWith('audio/') && (
            <div className="audio-preview">
              <audio controls>
                <source src={URL.createObjectURL(file)} type={file.type} />
                Your browser does not support the audio tag.
              </audio>
            </div>
          )}
          
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              name="title"
              value={metadata.title}
              onChange={handleMetadataChange}
              className="form-control"
              disabled={uploading}
            />
          </div>
          
          <div className="form-group">
            <label>Description (optional)</label>
            <textarea
              name="description"
              value={metadata.description}
              onChange={handleMetadataChange}
              className="form-control"
              rows="3"
              disabled={uploading}
            ></textarea>
          </div>
          
          <div className="form-group">
            <label>Tags (comma separated, optional)</label>
            <input
              type="text"
              name="tags"
              value={metadata.tags}
              onChange={handleMetadataChange}
              className="form-control"
              placeholder="e.g. course, intro, lecture"
              disabled={uploading}
            />
          </div>
          
          {uploading && (
            <div className="upload-progress">
              <div className="progress">
                <div 
                  className="progress-bar" 
                  role="progressbar" 
                  style={{ width: `${uploadProgress}%` }}
                  aria-valuenow={uploadProgress} 
                  aria-valuemin="0" 
                  aria-valuemax="100"
                >
                  {uploadProgress}%
                </div>
              </div>
            </div>
          )}
          
          <div className="upload-actions">
            <button 
              className="btn btn-primary"
              onClick={uploadFile}
              disabled={uploading}
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
            
            <button 
              className="btn btn-secondary"
              onClick={cancelUpload}
              disabled={uploading}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MediaUploader;
