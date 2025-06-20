import React, { useState, useEffect, useRef } from 'react';
import { Form, Button, Card, Row, Col, Alert } from 'react-bootstrap';
import { v4 as uuidv4 } from 'uuid';
// Font Awesome icons removed - unused imports
import './AdvancedQuestionStyles.css';
 


/**
 * Hotspot Question Editor Component
 * 
 * Allows creating and editing hotspot questions with clickable areas on an image
 */
const HotspotQuestionEditor = ({ questionData, onChange }) => {
  const [areas, setAreas] = useState([]);
  const [backgroundImage, setBackgroundImage] = useState('');
  const [canvasWidth, setCanvasWidth] = useState(800);
  const [canvasHeight, setCanvasHeight] = useState(600);
  const [currentShape, setCurrentShape] = useState('rectangle');
  const [error, setError] = useState('');
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentArea, setCurrentArea] = useState(null);
  const [startPoint, setStartPoint] = useState({ x: 0, y: 0 });
  
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  // Initialize from existing data if available
  useEffect(() => {
    if (questionData) {
      setAreas(questionData.hotspotAreas || []);
      setBackgroundImage(questionData.questionMedia || '');
      
      if (questionData.canvasWidth) {
        setCanvasWidth(questionData.canvasWidth);
      }
      
      if (questionData.canvasHeight) {
        setCanvasHeight(questionData.canvasHeight);
      }
    }
  }, [questionData]);

  // Update parent component when data changes
  useEffect(() => {
    if (onChange) {
      onChange({
        ...questionData,
        hotspotAreas: areas,
        questionMedia: backgroundImage,
        canvasWidth,
        canvasHeight
      });
    }
  }, [areas, backgroundImage, canvasWidth, canvasHeight, onChange, questionData]);

  // Add a new hotspot area
  const addArea = (shape, coordinates) => {
    const newArea = {
      id: `area-${uuidv4()}`,
      shape,
      coordinates,
      isCorrect: false,
      feedback: ''
    };
    setAreas([...areas, newArea]);
    setCurrentArea(newArea.id);
  };

  // Remove a hotspot area
  const removeArea = (id) => {
    setAreas(areas.filter(area => area.id !== id));
    if (currentArea === id) {
      setCurrentArea(null);
    }
  };

  // Update a hotspot area
  const updateArea = (id, field, value) => {
    setAreas(areas.map(area => 
      area.id === id ? { ...area, [field]: value } : area
    ));
  };

  // Handle mouse down on canvas
  const handleMouseDown = (e) => {
    if (!backgroundImage) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setIsDrawing(true);
    setStartPoint({ x, y });
    
    if (currentShape === 'rectangle') {
      setCurrentArea(null);
    } else if (currentShape === 'circle') {
      setCurrentArea(null);
    }
  };

  // Handle mouse move on canvas
  const handleMouseMove = (e) => {
    if (!isDrawing || !backgroundImage) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Draw preview shape
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Clear canvas and redraw background
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (backgroundImage) {
      const img = new Image();
      img.src = backgroundImage;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }
    
    // Draw existing areas
    areas.forEach(area => {
      drawArea(ctx, area);
    });
    
    // Draw current shape being created
    ctx.strokeStyle = '#007bff';
    ctx.lineWidth = 2;
    
    if (currentShape === 'rectangle') {
      ctx.beginPath();
      ctx.rect(startPoint.x, startPoint.y, x - startPoint.x, y - startPoint.y);
      ctx.stroke();
    } else if (currentShape === 'circle') {
      const radius = Math.sqrt(Math.pow(x - startPoint.x, 2) + Math.pow(y - startPoint.y, 2));
      ctx.beginPath();
      ctx.arc(startPoint.x, startPoint.y, radius, 0, 2 * Math.PI);
      ctx.stroke();
    }
  };

  // Handle mouse up on canvas
  const handleMouseUp = (e) => {
    if (!isDrawing || !backgroundImage) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    if (currentShape === 'rectangle') {
      // Calculate coordinates directly
      const coordinates = {
        x: Math.min(x, startPoint.x),
        y: Math.min(y, startPoint.y),
        width: Math.abs(x - startPoint.x),
        height: Math.abs(y - startPoint.y)
      };
      
      if (coordinates.width > 10 && coordinates.height > 10) {
        addArea('rectangle', coordinates);
      }
    } else if (currentShape === 'circle') {
      // Create circle area
      const radius = Math.sqrt(Math.pow(x - startPoint.x, 2) + Math.pow(y - startPoint.y, 2));
      
      if (radius > 10) {
        const coordinates = {
          x: startPoint.x,
          y: startPoint.y,
          radius
        };
        addArea('circle', coordinates);
      }
    }
    
    setIsDrawing(false);
    redrawCanvas();
  };

  // Draw a single area on the canvas
  const drawArea = useCallback((ctx, area) => {
    if (area.shape === 'rectangle') {
      ctx.beginPath();
      ctx.strokeStyle = area.isCorrect ? '#28a745' : '#007bff';
      ctx.lineWidth = 2;
      ctx.rect(
        area.coordinates.x,
        area.coordinates.y,
        area.coordinates.width,
        area.coordinates.height
      );
      ctx.stroke();
      
      // Fill with semi-transparent color
      ctx.fillStyle = area.isCorrect 
        ? 'rgba(40, 167, 69, 0.2)' 
        : 'rgba(0, 123, 255, 0.2)';
      ctx.fill();
    } else if (area.shape === 'circle') {
      ctx.beginPath();
      ctx.strokeStyle = area.isCorrect ? '#28a745' : '#007bff';
      ctx.lineWidth = 2;
      ctx.arc(
        area.coordinates.x,
        area.coordinates.y,
        area.coordinates.radius,
        0,
        2 * Math.PI
      );
      ctx.stroke();
      
      // Fill with semi-transparent color
      ctx.fillStyle = area.isCorrect 
        ? 'rgba(40, 167, 69, 0.2)' 
        : 'rgba(0, 123, 255, 0.2)';
      ctx.fill();
    }
    
    // Draw area ID or label
    ctx.fillStyle = '#000';
    ctx.font = '12px Arial';
    if (area.shape === 'rectangle') {
      ctx.fillText(
        area.id.substring(5, 9),
        area.coordinates.x + 5,
        area.coordinates.y + 15
      );
    } else if (area.shape === 'circle') {
      ctx.fillText(
        area.id.substring(5, 9),
        area.coordinates.x - 10,
        area.coordinates.y
      );
    }
  }, []);

  // Redraw the entire canvas
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background image
    if (backgroundImage) {
      const img = new Image();
      img.src = backgroundImage;
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        // Draw all areas
        areas.forEach(area => {
          drawArea(ctx, area);
        });
      };
    } else {
      // Draw all areas without background
      areas.forEach(area => {
        drawArea(ctx, area);
      });
    }
  }, [areas, backgroundImage, canvasRef, drawArea]);

  // Initialize canvas when component mounts or data changes
  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas, areas, backgroundImage, canvasWidth, canvasHeight]);

  // Validate the question configuration
  const validate = () => {
    if (!backgroundImage) {
      setError('You must provide a background image for the hotspot question');
      return false;
    }
    
    if (areas.length === 0) {
      setError('You must add at least one hotspot area');
      return false;
    }
    
    if (!areas.some(area => area.isCorrect)) {
      setError('At least one hotspot area must be marked as correct');
      return false;
    }
    
    setError('');
    return true;
  };

  return (
    <div className="hotspot-editor">
      {error && <Alert variant="danger">{error}</Alert>}
      
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Hotspot Image Settings</h5>
        </Card.Header>
        <Card.Body>
          <Form.Group className="mb-3">
            <Form.Label>Background Image URL</Form.Label>
            <Form.Control 
              type="text" 
              value={backgroundImage} 
              onChange={(e) => setBackgroundImage(e.target.value)}
              placeholder="Enter URL to image"
            />
            <Form.Text className="text-muted">
              Provide a URL to an image that students will click on
            </Form.Text>
          </Form.Group>
          
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Canvas Width (px)</Form.Label>
                <Form.Control 
                  type="number" 
                  value={canvasWidth} 
                  onChange={(e) => setCanvasWidth(parseInt(e.target.value, 10))}
                  min="300"
                  max="1200"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Canvas Height (px)</Form.Label>
                <Form.Control 
                  type="number" 
                  value={canvasHeight} 
                  onChange={(e) => setCanvasHeight(parseInt(e.target.value, 10))}
                  min="200"
                  max="800"
                />
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>
      
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Hotspot Editor</h5>
        </Card.Header>
        <Card.Body>
          <div className="drawing-toolbar mb-3">
            <Button 
              variant={currentShape === 'rectangle' ? 'primary' : 'outline-secondary'}
              onClick={() => setCurrentShape('rectangle')}
              className="me-2"
            >
              <FaSquare /> Rectangle
            </Button>
            <Button 
              variant={currentShape === 'circle' ? 'primary' : 'outline-secondary'}
              onClick={() => setCurrentShape('circle')}
              className="me-2"
            >
              <FaCircle /> Circle
            </Button>
            <Button 
              variant="outline-danger"
              onClick={() => {
                setAreas([]);
                redrawCanvas();
              }}
              className="ms-auto"
            >
              <FaTrash /> Clear All
            </Button>
          </div>
          
          <div className="hotspot-editor-container" ref={containerRef}>
            <canvas 
              ref={canvasRef}
              width={canvasWidth}
              height={canvasHeight}
              className="hotspot-canvas"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={() => {
                setIsDrawing(false);
                redrawCanvas();
              }}
            />
            {!backgroundImage && (
              <div className="canvas-placeholder">
                <p className="text-center text-muted">
                  Please add a background image URL above to start creating hotspots
                </p>
              </div>
            )}
          </div>
        </Card.Body>
      </Card>
      
      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Hotspot Areas</h5>
        </Card.Header>
        <Card.Body>
          {areas.length === 0 ? (
            <p className="text-muted text-center">No hotspot areas added yet. Draw areas on the canvas above.</p>
          ) : (
            areas.map((area, index) => (
              <div 
                key={area.id} 
                className={`hotspot-area-editor mb-3 p-3 border rounded ${currentArea === area.id ? 'border-primary' : ''}`}
                onClick={() => setCurrentArea(area.id)}
              >
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <h6>
                    {area.shape === 'rectangle' ? <FaSquare className="me-2" /> : <FaCircle className="me-2" />}
                    Area {index + 1} 
                    {area.isCorrect && <span className="text-success ms-2"><FaCheck /> Correct</span>}
                  </h6>
                  <Button 
                    variant="outline-danger" 
                    size="sm" 
                    onClick={() => removeArea(area.id)}
                  >
                    <FaTrash />
                  </Button>
                </div>
                
                <Form.Group className="mb-3">
                  <Form.Check 
                    type="checkbox"
                    id={`correct-${area.id}`}
                    label="This is a correct area (students should click here)"
                    checked={area.isCorrect}
                    onChange={(e) => updateArea(area.id, 'isCorrect', e.target.checked)}
                  />
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Feedback (Optional)</Form.Label>
                  <Form.Control 
                    as="textarea"
                    rows={2}
                    value={area.feedback} 
                    onChange={(e) => updateArea(area.id, 'feedback', e.target.value)}
                    placeholder="Feedback to show when this area is clicked"
                  />
                </Form.Group>
              </div>
            ))
          )}
        </Card.Body>
      </Card>
    </div>
  );
};

export default HotspotQuestionEditor;
