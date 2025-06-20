import React, { useState, useEffect } from 'react';
import { Form, Button, Alert, Card, Row, Col } from 'react-bootstrap';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { v4 as uuidv4 } from 'uuid';
import './DragAndDropQuestionEditor.css';

const DragAndDropQuestionEditor = ({ question, onSave, onCancel }) => {
  const [questionText, setQuestionText] = useState(question?.text || '');
  const [zones, setZones] = useState(question?.dragDropZones || []);
  const [items, setItems] = useState(question?.dragDropItems || []);
  const [error, setError] = useState('');
  const [imageUrl, setImageUrl] = useState(question?.imageUrl || '');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(question?.imageUrl || '');

  // Handle image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove image
  const removeImage = () => {
    setImageFile(null);
    setPreviewUrl('');
    setImageUrl('');
  };

  // Add a new drop zone
  const addZone = () => {
    const newZone = {
      id: uuidv4(),
      label: `Zone ${zones.length + 1}`,
      x: 50,
      y: 50,
      width: 100,
      height: 100,
      acceptedItems: []
    };
    setZones([...zones, newZone]);
  };

  // Remove a drop zone
  const removeZone = (id) => {
    setZones(zones.filter(zone => zone.id !== id));
  };

  // Update zone properties
  const updateZone = (id, field, value) => {
    setZones(zones.map(zone => 
      zone.id === id ? { ...zone, [field]: value } : zone
    ));
  };

  // Add a new drag item
  const addItem = () => {
    const newItem = {
      id: uuidv4(),
      text: `Item ${items.length + 1}`,
      correctZone: zones.length > 0 ? zones[0].id : null
    };
    setItems([...items, newItem]);
  };

  // Remove a drag item
  const removeItem = (id) => {
    setItems(items.filter(item => item.id !== id));
  };

  // Update item properties
  const updateItem = (id, field, value) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  // Save the question
  const handleSave = async () => {
    try {
      if (!questionText.trim()) {
        setError('Question text is required');
        return;
      }

      if (zones.length === 0) {
        setError('At least one drop zone is required');
        return;
      }

      if (items.length === 0) {
        setError('At least one drag item is required');
        return;
      }

      // Check if all items have a correct zone assigned
      const missingZones = items.some(item => !item.correctZone);
      if (missingZones) {
        setError('All items must have a correct zone assigned');
        return;
      }

      // Upload image if present
      let finalImageUrl = imageUrl;
      if (imageFile) {
        // Here you would typically upload the image to your server
        // and get back a URL. This is a placeholder.
        finalImageUrl = await uploadImage(imageFile);
      }

      const questionData = {
        text: questionText,
        type: 'drag_drop',
        dragDropZones: zones,
        dragDropItems: items,
        imageUrl: finalImageUrl
      };

      onSave(questionData);
    } catch (err) {
      setError(err.message || 'Failed to save question');
    }
  };

  // Placeholder for image upload function
  const uploadImage = async (file) => {
    // In a real implementation, you would upload the file to your server
    // and return the URL. This is just a placeholder.
    return URL.createObjectURL(file);
  };

  return (
    <div className="drag-drop-editor">
      {error && <Alert variant="danger">{error}</Alert>}
      
      <Card className="mb-4">
        <Card.Header>Question Content</Card.Header>
        <Card.Body>
          <Form.Group className="mb-3">
            <Form.Label>Question Text</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Enter your question here"
            />
          </Form.Group>
          
          <Form.Group className="mb-4">
            <Form.Label>Question Image (required for drag and drop)</Form.Label>
            <div className="d-flex align-items-center">
              <Form.Control
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="me-2"
              />
              {previewUrl && (
                <Button 
                  variant="outline-danger" 
                  size="sm"
                  onClick={removeImage}
                >
                  Remove
                </Button>
              )}
            </div>
            {previewUrl && (
              <div className="mt-3">
                <img 
                  src={previewUrl} 
                  alt="Question" 
                  style={{ maxWidth: '100%', maxHeight: '300px' }} 
                />
              </div>
            )}
          </Form.Group>
        </Card.Body>
      </Card>
      
      <Card className="mb-4">
        <Card.Header>Drop Zones</Card.Header>
        <Card.Body>
          {zones.map((zone, index) => (
            <Row key={zone.id} className="mb-3 align-items-end">
              <Col md={3}>
                <Form.Group>
                  <Form.Label>Label</Form.Label>
                  <Form.Control
                    value={zone.label}
                    onChange={(e) => updateZone(zone.id, 'label', e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={2}>
                <Form.Group>
                  <Form.Label>X Position</Form.Label>
                  <Form.Control
                    type="number"
                    value={zone.x}
                    onChange={(e) => updateZone(zone.id, 'x', parseInt(e.target.value, 10))}
                  />
                </Form.Group>
              </Col>
              <Col md={2}>
                <Form.Group>
                  <Form.Label>Y Position</Form.Label>
                  <Form.Control
                    type="number"
                    value={zone.y}
                    onChange={(e) => updateZone(zone.id, 'y', parseInt(e.target.value, 10))}
                  />
                </Form.Group>
              </Col>
              <Col md={2}>
                <Form.Group>
                  <Form.Label>Width</Form.Label>
                  <Form.Control
                    type="number"
                    value={zone.width}
                    onChange={(e) => updateZone(zone.id, 'width', parseInt(e.target.value, 10))}
                  />
                </Form.Group>
              </Col>
              <Col md={2}>
                <Form.Group>
                  <Form.Label>Height</Form.Label>
                  <Form.Control
                    type="number"
                    value={zone.height}
                    onChange={(e) => updateZone(zone.id, 'height', parseInt(e.target.value, 10))}
                  />
                </Form.Group>
              </Col>
              <Col md={1}>
                <Button 
                  variant="outline-danger" 
                  onClick={() => removeZone(zone.id)}
                >
                  X
                </Button>
              </Col>
            </Row>
          ))}
          <Button variant="outline-primary" onClick={addZone}>
            Add Drop Zone
          </Button>
        </Card.Body>
      </Card>
      
      <Card className="mb-4">
        <Card.Header>Drag Items</Card.Header>
        <Card.Body>
          {items.map((item, index) => (
            <Row key={item.id} className="mb-3 align-items-end">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Item Text</Form.Label>
                  <Form.Control
                    value={item.text}
                    onChange={(e) => updateItem(item.id, 'text', e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={5}>
                <Form.Group>
                  <Form.Label>Correct Zone</Form.Label>
                  <Form.Select
                    value={item.correctZone || ''}
                    onChange={(e) => updateItem(item.id, 'correctZone', e.target.value)}
                  >
                    <option value="">Select a zone</option>
                    {zones.map(zone => (
                      <option key={zone.id} value={zone.id}>
                        {zone.label}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={1}>
                <Button 
                  variant="outline-danger" 
                  onClick={() => removeItem(item.id)}
                >
                  X
                </Button>
              </Col>
            </Row>
          ))}
          <Button variant="outline-primary" onClick={addItem}>
            Add Drag Item
          </Button>
        </Card.Body>
      </Card>
      
      <div className="d-flex justify-content-between">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleSave}>
          Save Question
        </Button>
      </div>
    </div>
  );
};

export default DragAndDropQuestionEditor;
