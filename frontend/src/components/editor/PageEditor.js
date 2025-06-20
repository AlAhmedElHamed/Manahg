import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import EditorService from '../../services/editor.service';
import ElementPanel from './ElementPanel';
import EditorCanvas from './EditorCanvas';
import PropertyPanel from './PropertyPanel';
import StyleEditor from './StyleEditor';
import { Alert, Spinner } from 'react-bootstrap';
import './PageEditor.css';
 


const PageEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [landingPage, setLandingPage] = useState(null);
  const [elements, setElements] = useState([]);
  const [selectedElement, setSelectedElement] = useState(null);
  const [error, setError] = useState(null);
  const [activePanel, setActivePanel] = useState('properties');
  
  // Use the id from useParams as pageId
  const pageId = id;
  
  const fetchLandingPage = useCallback(async () => {
    try {
      setLoading(true);
      // Get the landing page data
      const response = await axios.get(`/api/landing-pages/${id}`);
      setLandingPage(response.data);
      
      // Get page elements using EditorService
      const pageElements = await EditorService.getPageElements(id);
      
      if (pageElements && Array.isArray(pageElements) && pageElements.length > 0) {
        setElements(pageElements);
      } else {
        // Default elements if none exist
        setElements([
          {
            id: 'header-1',
            type: 'header',
            x: 0,
            y: 0,
            width: 100,
            height: 10,
            content: 'Welcome to your landing page',
            styles: {
              fontSize: '32px',
              fontWeight: 'bold',
              textAlign: 'center',
              color: '#333333',
              padding: '20px'
            }
          }
        ]);
      }
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load landing page');
      setLoading(false);
    }
  }, [id]);
  
  useEffect(() => {
    fetchLandingPage();
  }, [fetchLandingPage]);

  const handleAddElement = async (elementType) => {
    try {
      // Create element locally first for immediate UI feedback
      const newElement = createNewElement(elementType);
      setElements([...elements, newElement]);
      setSelectedElement(newElement);
      
      // Then send to API
      if (pageId) {
        const savedElement = await EditorService.addElement(pageId, elementType, {
          x: newElement.x,
          y: newElement.y,
          width: newElement.width,
          height: newElement.height,
          style: newElement.style,
          content: newElement.content
        });
        
        // Update with server-generated ID and any other properties
        setElements(prevElements => 
          prevElements.map(el => 
            el.id === newElement.id ? { ...el, id: savedElement.id } : el
          )
        );
        
        // Update selected element if it was the one we just added
        if (selectedElement && selectedElement.id === newElement.id) {
          setSelectedElement({ ...selectedElement, id: savedElement.id });
        }
      }
    } catch (err) {
      console.error('Error adding element:', err);
      setError('Failed to add element. Please try again.');
    }
  };

  const createNewElement = (type) => {
    // Default element properties without mock data
    const defaultElement = {
      id: `element-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type: type,
      x: 50,
      y: elements.length * 50, // Position new elements below existing ones
      width: 200,
      height: 100,
      style: {}
    };

    switch (type) {
      case 'heading':
        return {
          ...defaultElement,
          content: 'New Heading',
          style: {
            ...defaultElement.style,
            fontSize: '24px',
            fontWeight: 'bold',
            textAlign: 'center',
            color: '#333333'
          }
        };
      case 'text':
        return {
          ...defaultElement,
          content: 'This is a paragraph of text. Click to edit this text.',
          style: {
            ...defaultElement.style,
            fontSize: '16px',
            color: '#666666',
            lineHeight: '1.5'
          }
        };
      case 'button':
        return {
          ...defaultElement,
          content: 'Click Me',
          link: '#',
          style: {
            ...defaultElement.style,
            backgroundColor: '#007bff',
            color: '#ffffff',
            padding: '10px 20px',
            borderRadius: '4px',
            textAlign: 'center',
            fontWeight: 'bold',
            cursor: 'pointer'
          }
        };
      case 'image':
        return {
          ...defaultElement,
          src: 'https://picsum.photos/200/100',
          alt: 'Image description',
          style: {
            ...defaultElement.style,
            objectFit: 'cover'
          }
        };
      case 'divider':
        return {
          ...defaultElement,
          height: 20,
          style: {
            ...defaultElement.style,
            borderTop: '1px solid #e9ecef',
            width: '100%'
          }
        };
      case 'form':
        return {
          ...defaultElement,
          height: 300,
          formFields: [
            { type: 'text', label: 'Name', placeholder: 'Enter your name', required: true },
            { type: 'email', label: 'Email', placeholder: 'Enter your email', required: true },
            { type: 'submit', label: 'Submit' }
          ],
          style: {
            ...defaultElement.style,
            padding: '20px',
            backgroundColor: '#f8f9fa',
            borderRadius: '4px'
          }
        };
      default:
        return defaultElement;
    }
  };

  const handleUpdateElement = (id, updates) => {
    const updatedElements = elements.map(element => {
      if (element.id === id) {
        const updatedElement = { ...element, ...updates };
        
        // If this is the currently selected element, update the selectedElement state
        if (selectedElement && selectedElement.id === id) {
          setSelectedElement(updatedElement);
        }
        
        return updatedElement;
      }
      return element;
    });
    
    setElements(updatedElements);
  };

  const handleDeleteElement = (id) => {
    setElements(elements.filter(element => element.id !== id));
    
    if (selectedElement && selectedElement.id === id) {
      setSelectedElement(null);
    }
  };

  const handleDuplicateElement = (id) => {
    const elementToDuplicate = elements.find(element => element.id === id);
    
    if (elementToDuplicate) {
      const duplicatedElement = {
        ...elementToDuplicate,
        id: `${elementToDuplicate.type}-${Date.now()}`,
        x: elementToDuplicate.x + 20,
        y: elementToDuplicate.y + 20
      };
      
      setElements([...elements, duplicatedElement]);
      setSelectedElement(duplicatedElement);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await axios.put(`/api/landing-pages/${id}`, {
        ...landingPage,
        elements
      });
      setSaving(false);
      alert('Landing page saved successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save landing page');
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page-editor loading">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-editor error">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/landing-pages')}>
          Back to Landing Pages
        </button>
      </div>
    );
  }

  return (
    <div className="page-editor">
      <div className="editor-header">
        <div className="editor-title">
          <h1>{landingPage.title} - Visual Editor</h1>
        </div>
        <div className="editor-actions">
          <button 
            className="btn btn-outline-secondary me-2" 
            onClick={() => navigate('/landing-pages')}
          >
            Cancel
          </button>
          <button 
            className="btn btn-primary" 
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
      
      <div className="editor-container">
        <div className="editor-sidebar left-sidebar">
          <ElementPanel onAddElement={handleAddElement} />
        </div>
        
        <div className="editor-main">
          <EditorCanvas 
            elements={elements}
            selectedElement={selectedElement}
            onSelectElement={setSelectedElement}
            onUpdateElement={handleUpdateElement}
            onDeleteElement={handleDeleteElement}
            onDuplicateElement={handleDuplicateElement}
          />
        </div>
        
        <div className="editor-sidebar right-sidebar">
          <div className="panel-tabs">
            <button 
              className={`tab-btn ${activePanel === 'properties' ? 'active' : ''}`}
              onClick={() => setActivePanel('properties')}
            >
              Properties
            </button>
            <button 
              className={`tab-btn ${activePanel === 'styles' ? 'active' : ''}`}
              onClick={() => setActivePanel('styles')}
            >
              Styles
            </button>
          </div>
          
          <div className="panel-content">
            {activePanel === 'properties' ? (
              <PropertyPanel 
                element={selectedElement} 
                onUpdateElement={handleUpdateElement} 
              />
            ) : (
              <StyleEditor 
                element={selectedElement} 
                onUpdateElement={handleUpdateElement} 
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PageEditor;
