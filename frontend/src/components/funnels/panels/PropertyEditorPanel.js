import React from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { FaTimes, FaTrash } from 'react-icons/fa';
import './PropertyEditorPanel.css';

// Import form components for each node type
import LandingPageForm from './forms/LandingPageForm';
import ConditionForm from './forms/ConditionForm';
import ActionForm from './forms/ActionForm';

const PropertyEditorPanel = ({ 
  selectedNode, 
  onClose, 
  onUpdate, 
  onDelete,
  availablePages 
}) => {
  const { t } = useTranslation('courses');

  if (!selectedNode) return null;

  const renderForm = () => {
    switch (selectedNode.type) {
      case 'landingPage':
        return (
          <LandingPageForm 
            node={selectedNode} 
            onUpdate={onUpdate} 
            availablePages={availablePages}
          />
        );
      case 'condition':
        return (
          <ConditionForm 
            node={selectedNode} 
            onUpdate={onUpdate}
          />
        );
      case 'action':
        return (
          <ActionForm 
            node={selectedNode} 
            onUpdate={onUpdate}
          />
        );
      default:
        return (
          <div className="no-editor-message">
            <p>{t('funnels.noEditorAvailable')}</p>
          </div>
        );
    }
  };

  const getNodeTypeLabel = () => {
    switch (selectedNode.type) {
      case 'landingPage':
        return t('funnels.landingPage');
      case 'condition':
        return t('funnels.condition');
      case 'action':
        return t('funnels.action');
      default:
        return t('funnels.node');
    }
  };

  return (
    <div className="property-editor-panel">
      <div className="panel-header">
        <div className="panel-title">
          <h3>
            {getNodeTypeLabel()}: {selectedNode.data.label || t('funnels.untitled')}
          </h3>
        </div>
        <div className="panel-actions">
          <button 
            className="btn-icon btn-delete" 
            onClick={() => onDelete(selectedNode.id)}
            title={t('common.delete')}
          >
            <FaTrash />
          </button>
          <button 
            className="btn-icon btn-close" 
            onClick={onClose}
            title={t('common.close')}
          >
            <FaTimes />
          </button>
        </div>
      </div>
      <div className="panel-body">
        {renderForm()}
      </div>
    </div>
  );
};

PropertyEditorPanel.propTypes = {
  selectedNode: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onUpdate: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  availablePages: PropTypes.array
};

export default PropertyEditorPanel;
