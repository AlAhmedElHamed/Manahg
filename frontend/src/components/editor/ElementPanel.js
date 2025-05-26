import React, { useCallback } from 'react';
import './ElementPanel.css';

const ElementPanel = ({ onAddElement }) => {
  // Element categories with their items
  const elementCategories = [
    {
      id: 'basic',
      name: 'Basic Elements',
      elements: [
        { type: 'heading', name: 'Heading', icon: 'fas fa-heading' },
        { type: 'text', name: 'Text', icon: 'fas fa-font' },
        { type: 'image', name: 'Image', icon: 'fas fa-image' },
        { type: 'button', name: 'Button', icon: 'fas fa-square' },
        { type: 'divider', name: 'Divider', icon: 'fas fa-minus' }
      ]
    },
    {
      id: 'layout',
      name: 'Layout',
      elements: [
        { type: 'container', name: 'Container', icon: 'fas fa-square-full' },
        { type: 'row', name: 'Row', icon: 'fas fa-grip-lines' },
        { type: 'column', name: 'Column', icon: 'fas fa-grip-lines-vertical' }
      ]
    },
    {
      id: 'media',
      name: 'Media',
      elements: [
        { type: 'video', name: 'Video', icon: 'fas fa-video' },
        { type: 'audio', name: 'Audio', icon: 'fas fa-volume-up' },
        { type: 'icon', name: 'Icon', icon: 'fas fa-icons' }
      ]
    },
    {
      id: 'forms',
      name: 'Forms',
      elements: [
        { type: 'form', name: 'Form', icon: 'fas fa-wpforms' },
        { type: 'input', name: 'Input Field', icon: 'fas fa-keyboard' },
        { type: 'textarea', name: 'Text Area', icon: 'fas fa-paragraph' },
        { type: 'checkbox', name: 'Checkbox', icon: 'fas fa-check-square' },
        { type: 'radio', name: 'Radio Button', icon: 'fas fa-dot-circle' },
        { type: 'select', name: 'Dropdown', icon: 'fas fa-caret-square-down' }
      ]
    },
    {
      id: 'advanced',
      name: 'Advanced',
      elements: [
        { type: 'countdown', name: 'Countdown Timer', icon: 'fas fa-clock' },
        { type: 'social', name: 'Social Icons', icon: 'fas fa-share-alt' },
        { type: 'map', name: 'Map', icon: 'fas fa-map-marker-alt' },
        { type: 'html', name: 'Custom HTML', icon: 'fas fa-code' }
      ]
    }
  ];

  return (
    <div className="element-panel">
      <div className="panel-header">
        <h3>Elements</h3>
        <p>Drag elements onto the canvas or click to add</p>
      </div>
      
      <div className="panel-content">
        {elementCategories.map(category => (
          <div key={category.id} className="element-category">
            <h4 className="category-title">{category.name}</h4>
            <div className="element-grid">
              {category.elements.map(element => (
                <div 
                  key={element.type} 
                  className="element-item"
                  onClick={() => onAddElement(element.type)}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('elementType', element.type);
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                >
                  <div className="element-icon">
                    <i className={element.icon}></i>
                  </div>
                  <div className="element-name">{element.name}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ElementPanel;
