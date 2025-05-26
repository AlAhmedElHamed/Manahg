import React, {useState, useCallback} from 'react';
import { useNavigate } from 'react-router-dom';
import TemplateGallery from '../components/templates/TemplateGallery';
import TemplatePreviewModal from '../components/templates/TemplatePreviewModal';
import CreateLandingPageModal from '../components/templates/CreateLandingPageModal';
import './TemplateGalleryPage.css';

const TemplateGalleryPage = () => {
  const navigate = useNavigate();
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Handle template selection
  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
    setShowPreviewModal(true);
  };

  // Close preview modal
  const closePreviewModal = () => {
    setShowPreviewModal(false);
  };

  // Open create landing page modal
  const openCreateModal = () => {
    setShowPreviewModal(false);
    setShowCreateModal(true);
  };

  // Close create landing page modal
  const closeCreateModal = () => {
    setShowCreateModal(false);
  };

  // Handle landing page creation success
  const handleLandingPageCreated = (landingPage) => {
    setShowCreateModal(false);
    navigate(`/landing-pages/${landingPage._id}/edit`);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Template Gallery</h1>
        <div className="header-actions">
          <button 
            className="btn btn-secondary"
            onClick={() => navigate('/landing-pages')}
          >
            My Landing Pages
          </button>
        </div>
      </div>
      
      <div className="page-content">
        <div className="gallery-intro">
          <h2>Choose a template to get started</h2>
          <p>Select from our professionally designed templates to create your landing page. All templates are fully customizable and mobile-responsive.</p>
        </div>
        
        <TemplateGallery onSelectTemplate={handleTemplateSelect} />
      </div>
      
      {/* Template Preview Modal */}
      {showPreviewModal && selectedTemplate && (
        <TemplatePreviewModal
          template={selectedTemplate}
          onClose={closePreviewModal}
          onUseTemplate={openCreateModal}
        />
      )}
      
      {/* Create Landing Page Modal */}
      {showCreateModal && selectedTemplate && (
        <CreateLandingPageModal
          template={selectedTemplate}
          onClose={closeCreateModal}
          onLandingPageCreated={handleLandingPageCreated}
        />
      )}
    </div>
  );
};

export default TemplateGalleryPage;
