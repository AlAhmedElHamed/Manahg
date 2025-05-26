import React, { useCallback } from 'react';
import './TemplateCard.css';

const TemplateCard = ({ template, onSelect }) => {
  // Format category for display
  const formatCategory = (category) => {
    return category
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <div className="template-card" onClick={onSelect}>
      <div className="template-thumbnail">
        <img src={template.thumbnail} alt={template.name} />
        {template.isResponsive && (
          <div className="responsive-badge">
            <span>Responsive</span>
          </div>
        )}
      </div>
      <div className="template-info">
        <h3 className="template-name">{template.name}</h3>
        <div className="template-meta">
          <span className="template-category">{formatCategory(template.category)}</span>
          <span className="template-usage">{template.usageCount} uses</span>
        </div>
        <p className="template-description">{template.description}</p>
        {template.tags && template.tags.length > 0 && (
          <div className="template-tags">
            {template.tags.map((tag, index) => (
              <span key={index} className="tag">{tag}</span>
            ))}
          </div>
        )}
      </div>
      <div className="template-actions">
        <button className="btn btn-primary">Use Template</button>
        <button className="btn btn-outline-secondary">Preview</button>
      </div>
    </div>
  );
};

export default TemplateCard;
