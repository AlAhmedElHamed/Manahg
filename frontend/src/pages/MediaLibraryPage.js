import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import MediaLibrary from '../components/media/MediaLibrary';
import './MediaLibraryPage.css';

const MediaLibraryPage = () => {
  const navigate = useNavigate();

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Media Library</h1>
        <button 
          className="btn btn-secondary"
          onClick={() => navigate(-1)}
        >
          Back
        </button>
      </div>
      
      <div className="page-content">
        <MediaLibrary showUploader={true} />
      </div>
    </div>
  );
};

export default MediaLibraryPage;
