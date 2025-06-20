import React, { useState, useEffect, useCallback } from 'react';
import EditorService from '../../services/editor.service';
import { Spinner, Alert } from 'react-bootstrap';
import './ElementPanel.css';

const ElementPanel = ({ onAddElement }) => {
  const [elementCategories, setElementCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchElementCategories = async () => {
      try {
        setLoading(true);
        const categories = await EditorService.getElementCategories();
        setElementCategories(categories);
        setError(null);
      } catch (err) {
        console.error('Error fetching element categories:', err);
        setError('Failed to load editor elements. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchElementCategories();
  }, []);
  
  // Fallback to default categories if API fails
  const defaultCategories = [
    {
      name: 'Basic',
      elements: [
        { type: 'heading', label: 'Heading', icon: 'fas fa-heading' },
        { type: 'paragraph', label: 'Paragraph', icon: 'fas fa-paragraph' },
        { type: 'button', label: 'Button', icon: 'fas fa-square' },
        { type: 'image', label: 'Image', icon: 'fas fa-image' }
      ]
    },
    {
      name: 'Advanced',
      elements: [
        { type: 'form', label: 'Form', icon: 'fas fa-wpforms' },
        { type: 'video', label: 'Video', icon: 'fas fa-video' },
        { type: 'countdown', label: 'Countdown', icon: 'fas fa-clock' },
        { type: 'html', label: 'HTML', icon: 'fas fa-code' }
      ]
    }
  ];

  if (loading) {
    return (
      <div className="element-panel d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  if (error) {
    return (
      <div className="element-panel">
        <Alert variant="danger">
          {error}
          <button 
            className="btn btn-sm btn-outline-danger ms-2" 
            onClick={() => {
              setLoading(true);
              EditorService.getElementCategories()
                .then(categories => {
                  setElementCategories(categories);
                  setError(null);
                })
                .catch(err => {
                  console.error('Error retrying element categories fetch:', err);
                  setError('Failed to load editor elements. Please try again.');
                })
                .finally(() => setLoading(false));
            }}
          >
            Retry
          </button>
        </Alert>
      </div>
    );
  }

  // Use API data or fall back to defaults if categories array is empty
  const categoriesToRender = elementCategories.length > 0 ? elementCategories : defaultCategories;

  return (
    <div className="element-panel">
      <div className="panel-header">
        <h3>Elements</h3>
        <p>Drag elements onto the canvas or click to add</p>
      </div>
      
      <div className="panel-content">
        {categoriesToRender.map(category => (
          <div key={category.id || category.name} className="element-category">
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
