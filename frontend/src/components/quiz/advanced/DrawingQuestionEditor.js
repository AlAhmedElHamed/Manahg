import React, { useState, useEffect, useRef } from 'react';
import { Form, Button, Card, Row, Col, Alert } from 'react-bootstrap';
import { 
  FaPencilAlt, FaEraser, FaSquare, FaCircle, FaFont, 
  FaSlash, FaUndo, FaRedo, FaTrash, FaSave, FaImage 
} from 'react-icons/fa';
import './AdvancedQuestionStyles.css';

/**
 * Drawing Question Editor Component
 * 
 * Allows creating and editing drawing questions with a canvas for students to draw on
 */
const DrawingQuestionEditor = ({ questionData, onChange }) => {
  const [drawingSettings, setDrawingSettings] = useState({
    canvasWidth: 800,
    canvasHeight: 600,
    backgroundImage: '',
    availableTools: ['pen', 'line', 'rectangle', 'circle', 'eraser', 'text'],
    referenceImage: '',
    scoringCriteria: ''
  });
  const [error, setError] = useState('');
  const [currentTool, setCurrentTool] = useState('pen');
  const [brushColor, setBrushColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(5);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastPoint, setLastPoint] = useState({ x: 0, y: 0 });
  
  const canvasRef = useRef(null);
  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);

  // Initialize from existing data if available
  useEffect(() => {
    if (questionData && questionData.drawingSettings) {
      setDrawingSettings({
        ...drawingSettings,
        ...questionData.drawingSettings
      });
    }
  }, [questionData]);

  // Update parent component when settings change
  useEffect(() => {
    if (onChange) {
      onChange({
        ...questionData,
        drawingSettings
      });
    }
  }, [drawingSettings, onChange, questionData]);

  // Handle canvas initialization
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background if available
    if (drawingSettings.backgroundImage) {
      const img = new Image();
      img.src = drawingSettings.backgroundImage;
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        saveToHistory();
      };
    } else {
      // White background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      saveToHistory();
    }
  }, [drawingSettings.canvasWidth, drawingSettings.canvasHeight, drawingSettings.backgroundImage]);

  // Handle tool change
  const handleToolChange = (tool) => {
    setCurrentTool(tool);
  };

  // Handle mouse down on canvas
  const handleMouseDown = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setIsDrawing(true);
    setLastPoint({ x, y });
    
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    
    if (currentTool === 'pen') {
      ctx.beginPath();
      ctx.moveTo(x, y);
    } else if (currentTool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, brushSize, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
  };

  // Handle mouse move on canvas
  const handleMouseMove = (e) => {
    if (!isDrawing) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    
    if (currentTool === 'pen') {
      ctx.lineTo(x, y);
      ctx.stroke();
    } else if (currentTool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, brushSize, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    
    setLastPoint({ x, y });
  };

  // Handle mouse up on canvas
  const handleMouseUp = (e) => {
    if (!isDrawing) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const ctx = canvas.getContext('2d');
    
    if (currentTool === 'line') {
      ctx.beginPath();
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else if (currentTool === 'rectangle') {
      ctx.beginPath();
      ctx.rect(
        lastPoint.x, 
        lastPoint.y, 
        x - lastPoint.x, 
        y - lastPoint.y
      );
      ctx.stroke();
    } else if (currentTool === 'circle') {
      const radius = Math.sqrt(
        Math.pow(x - lastPoint.x, 2) + 
        Math.pow(y - lastPoint.y, 2)
      );
      ctx.beginPath();
      ctx.arc(lastPoint.x, lastPoint.y, radius, 0, Math.PI * 2);
      ctx.stroke();
    } else if (currentTool === 'text') {
      const text = prompt('Enter text:');
      if (text) {
        ctx.font = `${brushSize * 2}px Arial`;
        ctx.fillStyle = brushColor;
        ctx.fillText(text, x, y);
      }
    }
    
    setIsDrawing(false);
    saveToHistory();
  };

  // Save current canvas state to history
  const saveToHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Remove any future states if we're in the middle of the history
    if (historyIndexRef.current < historyRef.current.length - 1) {
      historyRef.current = historyRef.current.slice(0, historyIndexRef.current + 1);
    }
    
    // Add current state to history
    historyRef.current.push(canvas.toDataURL());
    historyIndexRef.current = historyRef.current.length - 1;
    
    // Limit history size
    if (historyRef.current.length > 20) {
      historyRef.current.shift();
      historyIndexRef.current--;
    }
  };

  // Undo last action
  const handleUndo = () => {
    if (historyIndexRef.current > 0) {
      historyIndexRef.current--;
      loadFromHistory();
    }
  };

  // Redo last undone action
  const handleRedo = () => {
    if (historyIndexRef.current < historyRef.current.length - 1) {
      historyIndexRef.current++;
      loadFromHistory();
    }
  };

  // Load canvas state from history
  const loadFromHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.src = historyRef.current[historyIndexRef.current];
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
  };

  // Clear the canvas
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Redraw background if available
    if (drawingSettings.backgroundImage) {
      const img = new Image();
      img.src = drawingSettings.backgroundImage;
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        saveToHistory();
      };
    } else {
      // White background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      saveToHistory();
    }
  };

  // Update a drawing setting
  const updateDrawingSetting = (field, value) => {
    setDrawingSettings({
      ...drawingSettings,
      [field]: value
    });
  };

  // Toggle a tool in available tools
  const toggleTool = (tool) => {
    const tools = [...drawingSettings.availableTools];
    const index = tools.indexOf(tool);
    
    if (index === -1) {
      tools.push(tool);
    } else {
      tools.splice(index, 1);
    }
    
    updateDrawingSetting('availableTools', tools);
  };

  // Validate the question configuration
  const validate = () => {
    if (drawingSettings.availableTools.length === 0) {
      setError('You must enable at least one drawing tool');
      return false;
    }
    
    if (!drawingSettings.scoringCriteria) {
      setError('Please provide scoring criteria for the drawing question');
      return false;
    }
    
    setError('');
    return true;
  };

  return (
    <div className="drawing-editor">
      {error && <Alert variant="danger">{error}</Alert>}
      
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Drawing Canvas Settings</h5>
        </Card.Header>
        <Card.Body>
          <Form.Group className="mb-3">
            <Form.Label>Background Image URL (Optional)</Form.Label>
            <Form.Control 
              type="text" 
              value={drawingSettings.backgroundImage} 
              onChange={(e) => updateDrawingSetting('backgroundImage', e.target.value)}
              placeholder="Enter URL to background image"
            />
            <Form.Text className="text-muted">
              If provided, this image will be used as the background for the drawing canvas
            </Form.Text>
          </Form.Group>
          
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Canvas Width (px)</Form.Label>
                <Form.Control 
                  type="number" 
                  value={drawingSettings.canvasWidth} 
                  onChange={(e) => updateDrawingSetting('canvasWidth', parseInt(e.target.value, 10))}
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
                  value={drawingSettings.canvasHeight} 
                  onChange={(e) => updateDrawingSetting('canvasHeight', parseInt(e.target.value, 10))}
                  min="200"
                  max="800"
                />
              </Form.Group>
            </Col>
          </Row>
          
          <Form.Group className="mb-3">
            <Form.Label>Reference Image URL (Optional)</Form.Label>
            <Form.Control 
              type="text" 
              value={drawingSettings.referenceImage} 
              onChange={(e) => updateDrawingSetting('referenceImage', e.target.value)}
              placeholder="Enter URL to reference image"
            />
            <Form.Text className="text-muted">
              If provided, this image will be shown to students as a reference for their drawing
            </Form.Text>
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label>Available Drawing Tools</Form.Label>
            <div className="d-flex flex-wrap gap-2">
              <Form.Check 
                type="checkbox"
                id="tool-pen"
                label="Pen"
                checked={drawingSettings.availableTools.includes('pen')}
                onChange={() => toggleTool('pen')}
                inline
              />
              <Form.Check 
                type="checkbox"
                id="tool-line"
                label="Line"
                checked={drawingSettings.availableTools.includes('line')}
                onChange={() => toggleTool('line')}
                inline
              />
              <Form.Check 
                type="checkbox"
                id="tool-rectangle"
                label="Rectangle"
                checked={drawingSettings.availableTools.includes('rectangle')}
                onChange={() => toggleTool('rectangle')}
                inline
              />
              <Form.Check 
                type="checkbox"
                id="tool-circle"
                label="Circle"
                checked={drawingSettings.availableTools.includes('circle')}
                onChange={() => toggleTool('circle')}
                inline
              />
              <Form.Check 
                type="checkbox"
                id="tool-eraser"
                label="Eraser"
                checked={drawingSettings.availableTools.includes('eraser')}
                onChange={() => toggleTool('eraser')}
                inline
              />
              <Form.Check 
                type="checkbox"
                id="tool-text"
                label="Text"
                checked={drawingSettings.availableTools.includes('text')}
                onChange={() => toggleTool('text')}
                inline
              />
            </div>
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label>Scoring Criteria</Form.Label>
            <Form.Control 
              as="textarea"
              rows={3}
              value={drawingSettings.scoringCriteria} 
              onChange={(e) => updateDrawingSetting('scoringCriteria', e.target.value)}
              placeholder="Explain how the drawing will be scored"
            />
            <Form.Text className="text-muted">
              Provide clear instructions on how the drawing will be evaluated
            </Form.Text>
          </Form.Group>
        </Card.Body>
      </Card>
      
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Drawing Preview</h5>
        </Card.Header>
        <Card.Body>
          <div className="drawing-toolbar mb-3">
            <Button 
              variant={currentTool === 'pen' ? 'primary' : 'outline-secondary'}
              onClick={() => handleToolChange('pen')}
              className="drawing-tool-btn"
              title="Pen Tool"
            >
              <FaPencilAlt />
            </Button>
            <Button 
              variant={currentTool === 'line' ? 'primary' : 'outline-secondary'}
              onClick={() => handleToolChange('line')}
              className="drawing-tool-btn"
              title="Line Tool"
            >
              <FaSlash />
            </Button>
            <Button 
              variant={currentTool === 'rectangle' ? 'primary' : 'outline-secondary'}
              onClick={() => handleToolChange('rectangle')}
              className="drawing-tool-btn"
              title="Rectangle Tool"
            >
              <FaSquare />
            </Button>
            <Button 
              variant={currentTool === 'circle' ? 'primary' : 'outline-secondary'}
              onClick={() => handleToolChange('circle')}
              className="drawing-tool-btn"
              title="Circle Tool"
            >
              <FaCircle />
            </Button>
            <Button 
              variant={currentTool === 'eraser' ? 'primary' : 'outline-secondary'}
              onClick={() => handleToolChange('eraser')}
              className="drawing-tool-btn"
              title="Eraser Tool"
            >
              <FaEraser />
            </Button>
            <Button 
              variant={currentTool === 'text' ? 'primary' : 'outline-secondary'}
              onClick={() => handleToolChange('text')}
              className="drawing-tool-btn"
              title="Text Tool"
            >
              <FaFont />
            </Button>
            
            <div className="ms-3 d-flex align-items-center">
              <Form.Label className="me-2 mb-0">Color:</Form.Label>
              <Form.Control 
                type="color"
                value={brushColor}
                onChange={(e) => setBrushColor(e.target.value)}
                className="color-picker"
                title="Choose color"
              />
            </div>
            
            <div className="ms-3 d-flex align-items-center">
              <Form.Label className="me-2 mb-0">Size:</Form.Label>
              <Form.Range
                min="1"
                max="30"
                value={brushSize}
                onChange={(e) => setBrushSize(parseInt(e.target.value, 10))}
                className="size-slider"
              />
              <span className="ms-2">{brushSize}px</span>
            </div>
            
            <div className="ms-auto">
              <Button 
                variant="outline-secondary"
                onClick={handleUndo}
                className="me-1"
                title="Undo"
              >
                <FaUndo />
              </Button>
              <Button 
                variant="outline-secondary"
                onClick={handleRedo}
                className="me-1"
                title="Redo"
              >
                <FaRedo />
              </Button>
              <Button 
                variant="outline-danger"
                onClick={clearCanvas}
                title="Clear Canvas"
              >
                <FaTrash />
              </Button>
            </div>
          </div>
          
          <div className="drawing-canvas-container">
            <canvas 
              ref={canvasRef}
              width={drawingSettings.canvasWidth}
              height={drawingSettings.canvasHeight}
              className="drawing-canvas"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={() => {
                if (isDrawing) {
                  setIsDrawing(false);
                  saveToHistory();
                }
              }}
            />
          </div>
          
          {drawingSettings.referenceImage && (
            <div className="reference-image-container mt-3">
              <h6><FaImage className="me-2" /> Reference Image</h6>
              <img 
                src={drawingSettings.referenceImage}
                alt="Reference for drawing"
                className="reference-image"
              />
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
};

export default DrawingQuestionEditor;
