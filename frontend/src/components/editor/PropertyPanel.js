import React, {useState, useCallback, useEffect} from 'react';
import EditorService from '../../services/editor.service';
import { Spinner, Alert } from 'react-bootstrap';
import './PropertyPanel.css';
 


const PropertyPanel = ({ element, onUpdateElement }) => {
  const [activeTab, setActiveTab] = useState('content');
  
  if (!element) {
    return (
      <div className="property-panel">
        <div className="panel-header">
          <h3>Properties</h3>
          <p>Select an element to edit its properties</p>
        </div>
        <div className="panel-content empty-panel">
          <div className="no-selection">
            <i className="fas fa-mouse-pointer"></i>
            <p>No element selected</p>
          </div>
        </div>
      </div>
    );
  }
  
  const { id, type, content, style, settings } = element;
  
  // Handle content change
  const handleContentChange = (e) => {
    onUpdateElement(id, { content: e.target.value });
  };
  
  // Handle style change
  const handleStyleChange = (property, value) => {
    onUpdateElement(id, {
      style: {
        ...element.style,
        [property]: value
      }
    });
  };
  
  // Handle settings change
  const handleSettingsChange = (property, value) => {
    onUpdateElement(id, {
      settings: {
        ...element.settings,
        [property]: value
      }
    });
  };
  
  // Handle nested settings change
  const handleNestedSettingsChange = (parent, property, value) => {
    onUpdateElement(id, {
      settings: {
        ...element.settings,
        [parent]: {
          ...element.settings[parent],
          [property]: value
        }
      }
    });
  };
  
  // Handle form field change
  const handleFormFieldChange = (fieldId, property, value) => {
    if (type === 'form' && settings?.fields) {
      const updatedFields = settings.fields.map(field => {
        if (field.id === fieldId) {
          return { ...field, [property]: value };
        }
        return field;
      });
      
      handleSettingsChange('fields', updatedFields);
    }
  };
  
  // Add new form field
  const addFormField = async () => {
    // Create a new field with default values
    const newField = {
      id: `field-${Date.now()}`,
      type: 'text',
      label: 'New Field',
      placeholder: 'Enter value'
    };
    
    const updatedFields = [...(settings?.fields || []), newField];
    handleSettingsChange('fields', updatedFields);
  };
  
  // Remove form field
  const removeFormField = (fieldId) => {
    if (type === 'form' && settings?.fields) {
      const updatedFields = settings.fields.filter(field => field.id !== fieldId);
      handleSettingsChange('fields', updatedFields);
    }
  };
  
  // Render content tab
  const renderContentTab = () => {
    switch (type) {
      case 'heading':
      case 'text':
      case 'button':
        return (
          <div className="property-group">
            <label>Text Content</label>
            <textarea
              value={content}
              onChange={handleContentChange}
              rows={5}
              className="property-input"
            ></textarea>
          </div>
        );
      case 'image':
        return (
          <>
            <div className="property-group">
              <label>Image URL</label>
              <input
                type="text"
                value={content}
                onChange={handleContentChange}
                className="property-input"
                placeholder="Enter image URL"
              />
            </div>
            <div className="property-group">
              <label>Alt Text</label>
              <input
                type="text"
                value={settings?.altText || ''}
                onChange={(e) => handleSettingsChange('altText', e.target.value)}
                className="property-input"
                placeholder="Describe the image"
              />
            </div>
            <div className="property-group">
              <label>Link URL (optional)</label>
              <input
                type="text"
                value={settings?.linkUrl || ''}
                onChange={(e) => handleSettingsChange('linkUrl', e.target.value)}
                className="property-input"
                placeholder="Enter URL if image should be clickable"
              />
            </div>
          </>
        );
      case 'video':
        return (
          <>
            <div className="property-group">
              <label>Video URL</label>
              <input
                type="text"
                value={settings?.videoUrl || ''}
                onChange={(e) => handleSettingsChange('videoUrl', e.target.value)}
                className="property-input"
                placeholder="Enter YouTube or Vimeo URL"
              />
            </div>
            <div className="property-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  checked={settings?.autoplay || false}
                  onChange={(e) => handleSettingsChange('autoplay', e.target.checked)}
                />
                Autoplay
              </label>
            </div>
            <div className="property-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  checked={settings?.controls !== false}
                  onChange={(e) => handleSettingsChange('controls', e.target.checked)}
                />
                Show Controls
              </label>
            </div>
            <div className="property-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  checked={settings?.muted || false}
                  onChange={(e) => handleSettingsChange('muted', e.target.checked)}
                />
                Muted
              </label>
            </div>
          </>
        );
      case 'form':
        return (
          <>
            <div className="property-group">
              <label>Submit Button Text</label>
              <input
                type="text"
                value={settings?.submitButtonText || 'Submit'}
                onChange={(e) => handleSettingsChange('submitButtonText', e.target.value)}
                className="property-input"
              />
            </div>
            <div className="property-group">
              <label>Success Message</label>
              <input
                type="text"
                value={settings?.successMessage || 'Form submitted successfully!'}
                onChange={(e) => handleSettingsChange('successMessage', e.target.value)}
                className="property-input"
              />
            </div>
            <div className="property-group">
              <label>Redirect URL (optional)</label>
              <input
                type="text"
                value={settings?.redirectUrl || ''}
                onChange={(e) => handleSettingsChange('redirectUrl', e.target.value)}
                className="property-input"
                placeholder="Redirect after submission"
              />
            </div>
            <div className="property-group">
              <div className="group-header">
                <label>Form Fields</label>
                <button 
                  className="add-field-btn"
                  onClick={addFormField}
                >
                  <i className="fas fa-plus"></i> Add Field
                </button>
              </div>
              
              {settings?.fields?.map((field, index) => (
                <div key={field.id} className="form-field-item">
                  <div className="field-header">
                    <span>Field {index + 1}: {field.type}</span>
                    <button 
                      className="remove-field-btn"
                      onClick={() => removeFormField(field.id)}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                  
                  <div className="field-properties">
                    <div className="field-property">
                      <label>Type</label>
                      <select
                        value={field.type}
                        onChange={(e) => handleFormFieldChange(field.id, 'type', e.target.value)}
                        className="property-input"
                      >
                        <option value="text">Text</option>
                        <option value="email">Email</option>
                        <option value="number">Number</option>
                        <option value="tel">Phone</option>
                        <option value="date">Date</option>
                        <option value="textarea">Text Area</option>
                      </select>
                    </div>
                    
                    <div className="field-property">
                      <label>Label</label>
                      <input
                        type="text"
                        value={field.label}
                        onChange={(e) => handleFormFieldChange(field.id, 'label', e.target.value)}
                        className="property-input"
                      />
                    </div>
                    
                    <div className="field-property">
                      <label>Placeholder</label>
                      <input
                        type="text"
                        value={field.placeholder}
                        onChange={(e) => handleFormFieldChange(field.id, 'placeholder', e.target.value)}
                        className="property-input"
                      />
                    </div>
                    
                    <div className="field-property checkbox-group">
                      <label>
                        <input
                          type="checkbox"
                          checked={field.required || false}
                          onChange={(e) => handleFormFieldChange(field.id, 'required', e.target.checked)}
                        />
                        Required
                      </label>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        );
      case 'button':
        return (
          <>
            <div className="property-group">
              <label>Button Text</label>
              <input
                type="text"
                value={content}
                onChange={handleContentChange}
                className="property-input"
              />
            </div>
            <div className="property-group">
              <label>Link URL</label>
              <input
                type="text"
                value={settings?.linkUrl || '#'}
                onChange={(e) => handleSettingsChange('linkUrl', e.target.value)}
                className="property-input"
                placeholder="Enter URL"
              />
            </div>
            <div className="property-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  checked={settings?.openInNewTab || false}
                  onChange={(e) => handleSettingsChange('openInNewTab', e.target.checked)}
                />
                Open in New Tab
              </label>
            </div>
          </>
        );
      default:
        return (
          <div className="property-group">
            <p>No content properties available for this element type.</p>
          </div>
        );
    }
  };
  
  // Render style tab
  const renderStyleTab = () => {
    return (
      <>
        {/* Text styling (for text-based elements) */}
        {['heading', 'text', 'button'].includes(type) && (
          <>
            <div className="property-group">
              <label>Font Size</label>
              <div className="input-with-unit">
                <input
                  type="number"
                  value={parseInt(style?.fontSize) || ''}
                  onChange={(e) => handleStyleChange('fontSize', `${e.target.value}px`)}
                  className="property-input"
                  min="8"
                  max="72"
                />
                <span className="unit">px</span>
              </div>
            </div>
            
            <div className="property-group">
              <label>Color</label>
              <div className="color-picker">
                <input
                  type="color"
                  value={style?.color || '#000000'}
                  onChange={(e) => handleStyleChange('color', e.target.value)}
                  className="color-input"
                />
                <input
                  type="text"
                  value={style?.color || ''}
                  onChange={(e) => handleStyleChange('color', e.target.value)}
                  className="property-input"
                  placeholder="#000000"
                />
              </div>
            </div>
            
            <div className="property-group">
              <label>Font Weight</label>
              <select
                value={style?.fontWeight || 'normal'}
                onChange={(e) => handleStyleChange('fontWeight', e.target.value)}
                className="property-input"
              >
                <option value="normal">Normal</option>
                <option value="bold">Bold</option>
                <option value="lighter">Lighter</option>
                <option value="bolder">Bolder</option>
                <option value="100">100</option>
                <option value="200">200</option>
                <option value="300">300</option>
                <option value="400">400</option>
                <option value="500">500</option>
                <option value="600">600</option>
                <option value="700">700</option>
                <option value="800">800</option>
                <option value="900">900</option>
              </select>
            </div>
            
            <div className="property-group">
              <label>Text Align</label>
              <div className="button-group">
                <button
                  className={`style-btn ${style?.textAlign === 'left' ? 'active' : ''}`}
                  onClick={() => handleStyleChange('textAlign', 'left')}
                >
                  <i className="fas fa-align-left"></i>
                </button>
                <button
                  className={`style-btn ${style?.textAlign === 'center' ? 'active' : ''}`}
                  onClick={() => handleStyleChange('textAlign', 'center')}
                >
                  <i className="fas fa-align-center"></i>
                </button>
                <button
                  className={`style-btn ${style?.textAlign === 'right' ? 'active' : ''}`}
                  onClick={() => handleStyleChange('textAlign', 'right')}
                >
                  <i className="fas fa-align-right"></i>
                </button>
                <button
                  className={`style-btn ${style?.textAlign === 'justify' ? 'active' : ''}`}
                  onClick={() => handleStyleChange('textAlign', 'justify')}
                >
                  <i className="fas fa-align-justify"></i>
                </button>
              </div>
            </div>
          </>
        )}
        
        {/* Background color (for most elements) */}
        {!['image', 'video', 'divider'].includes(type) && (
          <div className="property-group">
            <label>Background Color</label>
            <div className="color-picker">
              <input
                type="color"
                value={style?.backgroundColor || '#ffffff'}
                onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
                className="color-input"
              />
              <input
                type="text"
                value={style?.backgroundColor || ''}
                onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
                className="property-input"
                placeholder="#ffffff"
              />
            </div>
          </div>
        )}
        
        {/* Border styling (for most elements) */}
        <div className="property-group">
          <label>Border</label>
          <div className="border-controls">
            <div className="input-with-unit">
              <input
                type="number"
                value={parseInt(style?.borderWidth) || ''}
                onChange={(e) => handleStyleChange('borderWidth', `${e.target.value}px`)}
                className="property-input"
                min="0"
                max="20"
                placeholder="Width"
              />
              <span className="unit">px</span>
            </div>
            
            <select
              value={style?.borderStyle || 'none'}
              onChange={(e) => handleStyleChange('borderStyle', e.target.value)}
              className="property-input"
            >
              <option value="none">None</option>
              <option value="solid">Solid</option>
              <option value="dashed">Dashed</option>
              <option value="dotted">Dotted</option>
              <option value="double">Double</option>
            </select>
            
            <div className="color-picker">
              <input
                type="color"
                value={style?.borderColor || '#000000'}
                onChange={(e) => handleStyleChange('borderColor', e.target.value)}
                className="color-input"
              />
            </div>
          </div>
        </div>
        
        <div className="property-group">
          <label>Border Radius</label>
          <div className="input-with-unit">
            <input
              type="number"
              value={parseInt(style?.borderRadius) || ''}
              onChange={(e) => handleStyleChange('borderRadius', `${e.target.value}px`)}
              className="property-input"
              min="0"
              max="100"
            />
            <span className="unit">px</span>
          </div>
        </div>
        
        {/* Padding */}
        <div className="property-group">
          <label>Padding</label>
          <div className="padding-controls">
            <div className="input-with-unit">
              <input
                type="number"
                value={parseInt(style?.padding) || ''}
                onChange={(e) => handleStyleChange('padding', `${e.target.value}px`)}
                className="property-input"
                min="0"
                max="100"
                placeholder="All"
              />
              <span className="unit">px</span>
            </div>
          </div>
        </div>
      </>
    );
  };
  
  // Render position tab
  const renderPositionTab = () => {
    return (
      <>
        <div className="property-group">
          <label>Position</label>
          <div className="position-controls">
            <div className="position-input">
              <label>X</label>
              <div className="input-with-unit">
                <input
                  type="number"
                  value={element.position.x}
                  onChange={(e) => onUpdateElement(id, { 
                    position: { ...element.position, x: parseInt(e.target.value) || 0 } 
                  })}
                  className="property-input"
                />
                <span className="unit">px</span>
              </div>
            </div>
            
            <div className="position-input">
              <label>Y</label>
              <div className="input-with-unit">
                <input
                  type="number"
                  value={element.position.y}
                  onChange={(e) => onUpdateElement(id, { 
                    position: { ...element.position, y: parseInt(e.target.value) || 0 } 
                  })}
                  className="property-input"
                />
                <span className="unit">px</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="property-group">
          <label>Size</label>
          <div className="size-controls">
            <div className="size-input">
              <label>Width</label>
              <div className="input-with-unit">
                <input
                  type="number"
                  value={element.size.width}
                  onChange={(e) => onUpdateElement(id, { 
                    size: { ...element.size, width: parseInt(e.target.value) || 0 } 
                  })}
                  className="property-input"
                  min="10"
                />
                <span className="unit">px</span>
              </div>
            </div>
            
            <div className="size-input">
              <label>Height</label>
              <div className="input-with-unit">
                <input
                  type="number"
                  value={element.size.height}
                  onChange={(e) => onUpdateElement(id, { 
                    size: { ...element.size, height: parseInt(e.target.value) || 0 } 
                  })}
                  className="property-input"
                  min="10"
                />
                <span className="unit">px</span>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  };
  
  return (
    <div className="property-panel">
      <div className="panel-header">
        <h3>Properties: {type.charAt(0).toUpperCase() + type.slice(1)}</h3>
      </div>
      
      <div className="panel-tabs">
        <button 
          className={`tab-btn ${activeTab === 'content' ? 'active' : ''}`}
          onClick={() => setActiveTab('content')}
        >
          Content
        </button>
        <button 
          className={`tab-btn ${activeTab === 'style' ? 'active' : ''}`}
          onClick={() => setActiveTab('style')}
        >
          Style
        </button>
        <button 
          className={`tab-btn ${activeTab === 'position' ? 'active' : ''}`}
          onClick={() => setActiveTab('position')}
        >
          Position
        </button>
      </div>
      
      <div className="panel-content">
        {activeTab === 'content' && renderContentTab()}
        {activeTab === 'style' && renderStyleTab()}
        {activeTab === 'position' && renderPositionTab()}
      </div>
    </div>
  );
};

export default PropertyPanel;
