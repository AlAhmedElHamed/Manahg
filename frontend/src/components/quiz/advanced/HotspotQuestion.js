import React, { useState, useRef, useEffect } from 'react';
import { Form, Button, Alert, Card, Row, Col } from 'react-bootstrap';
import { v4 as uuidv4 } from 'uuid';
import './HotspotQuestion.css';

const HotspotQuestion = ({ question, onSave, onCancel }) => {
  const [questionData, setQuestionData] = useState({
    text: question?.text || '',
    imageUrl: question?.imageUrl || '',
    hotspots: question?.hotspots || [],
    points: question?.points || 5,
    timeLimit: question?.timeLimit || 60,
    required: question?.required !== undefined ? question.required : true
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(question?.imageUrl || '');
  const [selectedHotspot, setSelectedHotspot] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState({ x: 0, y: 0 });
  
  const imageContainerRef = useRef(null);
  const imageRef = useRef(null);

  // Handle form field changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setQuestionData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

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
    setQuestionData(prev => ({
      ...prev,
      imageUrl: ''
    }));
  };

  // Start drawing a new hotspot
  const handleMouseDown = (e) => {
    if (!previewUrl) return;
    
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setIsDrawing(true);
    setStartPoint({ x, y });
    
    // Create a new hotspot
    const newHotspot = {
      id: uuidv4(),
      x,
      y,
      width: 0,
      height: 0,
      label: `Hotspot ${questionData.hotspots.length + 1}`
    };
    
    setQuestionData(prev => ({
      ...prev,
      hotspots: [...prev.hotspots, newHotspot]
    }));
    
    setSelectedHotspot(newHotspot.id);
  };

  // Update hotspot size while drawing
  const handleMouseMove = (e) => {
    if (!isDrawing || !selectedHotspot) return;
    
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setQuestionData(prev => ({
      ...prev,
      hotspots: prev.hotspots.map(hotspot => {
        if (hotspot.id === selectedHotspot) {
          return {
            ...hotspot,
            x: Math.min(startPoint.x, x),
            y: Math.min(startPoint.y, y),
            width: Math.abs(x - startPoint.x),
            height: Math.abs(y - startPoint.y)
          };
        }
        return hotspot;
      })
    }));
  };

  // Finish drawing a hotspot
  const handleMouseUp = () => {
    if (isDrawing) {
      setIsDrawing(false);
      
      // Remove hotspots that are too small
      setQuestionData(prev => ({
        ...prev,
        hotspots: prev.hotspots.filter(hotspot => 
          hotspot.width > 10 && hotspot.height > 10
        )
      }));
    }
  };

  // Select a hotspot for editing
  const selectHotspot = (id) => {
    setSelectedHotspot(id);
  };

  // Update hotspot properties
  const updateHotspot = (id, field, value) => {
    setQuestionData(prev => ({
      ...prev,
      hotspots: prev.hotspots.map(hotspot => 
        hotspot.id === id ? { ...hotspot, [field]: value } : hotspot
      )
    }));
  };

  // Remove a hotspot
  const removeHotspot = (id) => {
    setQuestionData(prev => ({
      ...prev,
      hotspots: prev.hotspots.filter(hotspot => hotspot.id !== id)
    }));
    
    if (selectedHotspot === id) {
      setSelectedHotspot(null);
    }
  };

  // Save hotspot question
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Validate required fields
      if (!questionData.text.trim()) {
        throw new Error('Question text is required');
      }

      if (!previewUrl) {
        throw new Error('An image is required for hotspot questions');
      }

      if (questionData.hotspots.length === 0) {
        throw new Error('At least one hotspot is required');
      }

      // Upload image if present
      let imageUrl = questionData.imageUrl;
      if (imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        // This would be replaced with your actual image upload API call
        // const response = await axios.post('/api/upload-image', formData);
        // imageUrl = response.data.url;
        
        // For now, we'll just use a placeholder
        imageUrl = URL.createObjectURL(imageFile);
      }

      // Prepare data for saving
      const dataToSave = {
        ...questionData,
        imageUrl,
        type: 'hotspot'
      };

      // Call the onSave callback with the prepared data
      onSave(dataToSave);
    } catch (err) {
      setError(err.message || 'Failed to save question');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hotspot-question-editor">
      {error && <Alert variant="danger">{error}</Alert>}
      
      <Form onSubmit={handleSubmit}>
        <Card className="mb-4">
          <Card.Header>Question Settings</Card.Header>
          <Card.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Points</Form.Label>
                  <Form.Control
                    type="number"
                    name="points"
                    value={questionData.points}
                    onChange={handleChange}
                    min="1"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Time Limit (seconds)</Form.Label>
                  <Form.Control
                    type="number"
                    name="timeLimit"
                    value={questionData.timeLimit}
                    onChange={handleChange}
                    min="10"
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Required Question"
                name="required"
                checked={questionData.required}
                onChange={handleChange}
              />
            </Form.Group>
          </Card.Body>
        </Card>
        
        <Card className="mb-4">
          <Card.Header>Question Content</Card.Header>
          <Card.Body>
            <Form.Group className="mb-3">
              <Form.Label>Question Text</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="text"
                value={questionData.text}
                onChange={handleChange}
                placeholder="Enter your question here (e.g., 'Click on all the correct areas')"
              />
            </Form.Group>
            
            <Form.Group className="mb-4">
              <Form.Label>Question Image (required)</Form.Label>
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
            </Form.Group>
          </Card.Body>
        </Card>
        
        <Card className="mb-4">
          <Card.Header>Hotspot Editor</Card.Header>
          <Card.Body>
            {!previewUrl ? (
              <Alert variant="info">
                Please upload an image first to create hotspots
              </Alert>
            ) : (
              <>
                <div className="mb-3">
                  <p>Click and drag on the image to create hotspot areas. Select a hotspot to edit its properties.</p>
                </div>
                
                <div 
                  className="image-container position-relative"
                  ref={imageContainerRef}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  style={{ cursor: 'crosshair' }}
                >
                  <img 
                    ref={imageRef}
                    src={previewUrl} 
                    alt="Hotspot" 
                    style={{ maxWidth: '100%', display: 'block' }}
                    draggable="false"
                  />
                  
                  {questionData.hotspots.map(hotspot => (
                    <div
                      key={hotspot.id}
                      className={`hotspot-area ${selectedHotspot === hotspot.id ? 'selected' : ''}`}
                      style={{
                        position: 'absolute',
                        left: `${hotspot.x}px`,
                        top: `${hotspot.y}px`,
                        width: `${hotspot.width}px`,
                        height: `${hotspot.height}px`,
                        border: '2px solid red',
                        backgroundColor: 'rgba(255, 0, 0, 0.2)',
                        cursor: 'pointer'
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectHotspot(hotspot.id);
                      }}
                    >
                      <div className="hotspot-label">{hotspot.label}</div>
                    </div>
                  ))}
                </div>
                
                <div className="hotspot-list mt-4">
                  <h5>Hotspot Areas</h5>
                  {questionData.hotspots.length === 0 ? (
                    <p>No hotspots created yet</p>
                  ) : (
                    questionData.hotspots.map(hotspot => (
                      <Card 
                        key={hotspot.id} 
                        className={`mb-2 ${selectedHotspot === hotspot.id ? 'border-primary' : ''}`}
                        onClick={() => selectHotspot(hotspot.id)}
                      >
                        <Card.Body className="py-2">
                          <Row className="align-items-center">
                            <Col>
                              <Form.Control
                                value={hotspot.label}
                                onChange={(e) => updateHotspot(hotspot.id, 'label', e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                              />
                            </Col>
                            <Col xs="auto">
                              <Button 
                                variant="outline-danger" 
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeHotspot(hotspot.id);
                                }}
                              >
                                Remove
                              </Button>
                            </Col>
                          </Row>
                        </Card.Body>
                      </Card>
                    ))
                  )}
                </div>
              </>
            )}
          </Card.Body>
        </Card>
        
        <div className="d-flex justify-content-between">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Question'}
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default HotspotQuestion;
