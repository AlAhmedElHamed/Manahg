import React, { useState, useEffect } from 'react';
import { Form, Button, Card, Row, Col, Alert } from 'react-bootstrap';
import { v4 as uuidv4 } from 'uuid';
import { FaPlus, FaTrash, FaArrowsAlt } from 'react-icons/fa';
import './AdvancedQuestionStyles.css';

/**
 * Drag and Drop Question Editor Component
 * 
 * Allows creating and editing drag and drop questions with items and drop zones
 */
const DragAndDropQuestionEditor = ({ questionData, onChange }) => {
  const [items, setItems] = useState([]);
  const [zones, setZones] = useState([]);
  const [error, setError] = useState('');

  // Initialize from existing data if available
  useEffect(() => {
    if (questionData) {
      setItems(questionData.dragDropItems || []);
      setZones(questionData.dropZones || []);
    }
  }, [questionData]);

  // Update parent component when items or zones change
  useEffect(() => {
    if (onChange) {
      onChange({
        ...questionData,
        dragDropItems: items,
        dropZones: zones
      });
    }
  }, [items, zones, onChange, questionData]);

  // Add a new drag item
  const addItem = () => {
    const newItem = {
      id: `item-${uuidv4()}`,
      text: '',
      category: '',
      correctZone: '',
      initialPosition: { x: 0, y: 0 }
    };
    setItems([...items, newItem]);
  };

  // Remove a drag item
  const removeItem = (id) => {
    setItems(items.filter(item => item.id !== id));
  };

  // Update a drag item
  const updateItem = (id, field, value) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  // Add a new drop zone
  const addZone = () => {
    const newZone = {
      id: `zone-${uuidv4()}`,
      name: '',
      acceptedItems: [],
      position: { x: 0, y: 0 },
      dimensions: { width: 200, height: 150 }
    };
    setZones([...zones, newZone]);
  };

  // Remove a drop zone
  const removeZone = (id) => {
    setZones(zones.filter(zone => zone.id !== id));
  };

  // Update a drop zone
  const updateZone = (id, field, value) => {
    setZones(zones.map(zone => 
      zone.id === id ? { ...zone, [field]: value } : zone
    ));
  };

  // Validate the question configuration
  const validate = () => {
    if (items.length === 0) {
      setError('You must add at least one drag item');
      return false;
    }
    
    if (zones.length === 0) {
      setError('You must add at least one drop zone');
      return false;
    }
    
    if (items.some(item => !item.text)) {
      setError('All drag items must have text content');
      return false;
    }
    
    if (zones.some(zone => !zone.name)) {
      setError('All drop zones must have names');
      return false;
    }
    
    setError('');
    return true;
  };

  return (
    <div className="drag-drop-editor">
      {error && <Alert variant="danger">{error}</Alert>}
      
      <Card className="mb-4">
        <Card.Header className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Drag Items</h5>
          <Button 
            variant="outline-primary" 
            size="sm" 
            onClick={addItem}
          >
            <FaPlus /> Add Item
          </Button>
        </Card.Header>
        <Card.Body>
          {items.length === 0 ? (
            <p className="text-muted text-center">No drag items added yet. Add items that users will drag to the correct zones.</p>
          ) : (
            items.map((item, index) => (
              <div key={item.id} className="drag-item-editor mb-3 p-3 border rounded">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <h6>Item {index + 1}</h6>
                  <Button 
                    variant="outline-danger" 
                    size="sm" 
                    onClick={() => removeItem(item.id)}
                  >
                    <FaTrash />
                  </Button>
                </div>
                
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Item Text</Form.Label>
                      <Form.Control 
                        type="text" 
                        value={item.text} 
                        onChange={(e) => updateItem(item.id, 'text', e.target.value)}
                        placeholder="Enter text for this item"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Category (Optional)</Form.Label>
                      <Form.Control 
                        type="text" 
                        value={item.category} 
                        onChange={(e) => updateItem(item.id, 'category', e.target.value)}
                        placeholder="Group items by category"
                      />
                    </Form.Group>
                  </Col>
                </Row>
                
                <Form.Group className="mb-3">
                  <Form.Label>Correct Drop Zone</Form.Label>
                  <Form.Select 
                    value={item.correctZone} 
                    onChange={(e) => updateItem(item.id, 'correctZone', e.target.value)}
                  >
                    <option value="">Select the correct zone</option>
                    {zones.map(zone => (
                      <option key={zone.id} value={zone.id}>
                        {zone.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </div>
            ))
          )}
        </Card.Body>
      </Card>
      
      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Drop Zones</h5>
          <Button 
            variant="outline-primary" 
            size="sm" 
            onClick={addZone}
          >
            <FaPlus /> Add Zone
          </Button>
        </Card.Header>
        <Card.Body>
          {zones.length === 0 ? (
            <p className="text-muted text-center">No drop zones added yet. Add zones where users will drop items.</p>
          ) : (
            zones.map((zone, index) => (
              <div key={zone.id} className="drop-zone-editor mb-3 p-3 border rounded">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <h6>Zone {index + 1}</h6>
                  <Button 
                    variant="outline-danger" 
                    size="sm" 
                    onClick={() => removeZone(zone.id)}
                  >
                    <FaTrash />
                  </Button>
                </div>
                
                <Form.Group className="mb-3">
                  <Form.Label>Zone Name</Form.Label>
                  <Form.Control 
                    type="text" 
                    value={zone.name} 
                    onChange={(e) => updateZone(zone.id, 'name', e.target.value)}
                    placeholder="Enter name for this zone"
                  />
                </Form.Group>
                
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Width (px)</Form.Label>
                      <Form.Control 
                        type="number" 
                        value={zone.dimensions.width} 
                        onChange={(e) => updateZone(zone.id, 'dimensions', {
                          ...zone.dimensions,
                          width: parseInt(e.target.value, 10)
                        })}
                        min="50"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Height (px)</Form.Label>
                      <Form.Control 
                        type="number" 
                        value={zone.dimensions.height} 
                        onChange={(e) => updateZone(zone.id, 'dimensions', {
                          ...zone.dimensions,
                          height: parseInt(e.target.value, 10)
                        })}
                        min="50"
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </div>
            ))
          )}
        </Card.Body>
      </Card>
      
      <div className="preview-section mt-4">
        <h5>Preview</h5>
        <div className="drag-drop-preview border rounded p-3">
          <div className="drag-items-container mb-3">
            <h6>Drag Items:</h6>
            <div className="d-flex flex-wrap gap-2">
              {items.map(item => (
                <div key={item.id} className="drag-item-preview">
                  <div className="drag-handle"><FaArrowsAlt /></div>
                  {item.text || 'Unnamed Item'}
                </div>
              ))}
            </div>
          </div>
          
          <div className="drop-zones-container">
            <h6>Drop Zones:</h6>
            <div className="d-flex flex-wrap gap-3">
              {zones.map(zone => (
                <div 
                  key={zone.id} 
                  className="drop-zone-preview"
                  style={{
                    width: `${zone.dimensions.width}px`,
                    height: `${zone.dimensions.height}px`
                  }}
                >
                  <div className="zone-name">{zone.name || 'Unnamed Zone'}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DragAndDropQuestionEditor;
