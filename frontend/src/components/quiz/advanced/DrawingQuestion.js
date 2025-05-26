import React, { useState, useEffect, useRef } from 'react';
import { Card, Button, Form, Row, Col } from 'react-bootstrap';
import { 
  FaPencilAlt, FaEraser, FaSquare, FaCircle, FaFont, 
  FaSlash, FaUndo, FaRedo, FaTrash, FaSave, FaImage 
} from 'react-icons/fa';
import './AdvancedQuestionStyles.css';

/**
 * Drawing Question Component
 * 
 * Allows students to answer drawing questions by creating drawings on a canvas
 */
const DrawingQuestion = ({ question, onAnswer, readOnly, userAnswer }) => {
  const [drawingSettings, setDrawingSettings] = useState({
    canvasWidth: 800,
    canvasHeight: 600,
    backgroundImage: '',
    availableTools: ['pen', 'line', 'rectangle', 'circle', 'eraser', 'text'],
    referenceImage: '',
    scoringCriteria: ''
  });
  const [currentTool, setCurrentTool] = useState('pen');
  const [brushColor, setBrushColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(5);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastPoint, setLastPoint] = useState({ x: 0, y: 0 });
  const [drawingData, setDrawingData] = useState(null);
  
  const canvasRef = useRef(null);
  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);

  // Initialize from question data
  useEffect(() => {
    if (question && question.drawingSettings) {
      setDrawingSettings({
        ...drawingSettings,
        ...question.drawingSettings
      });
    }
    
    // If we have a user answer, load the drawing
    if (userAnswer && userAnswer.drawingAnswer && userAnswer.drawingAnswer.svgData) {
      setDrawingData(userAnswer.drawingAnswer);
    }
  }, [question, userAnswer]);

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
        
        // If we have drawing data, load it
        if (drawingData && drawingData.imageUrl) {
          const drawingImg = new Image();
          drawingImg.src = drawingData.imageUrl;
          drawingImg.onload = () => {
            ctx.drawImage(drawingImg, 0, 0, canvas.width, canvas.height);
          };
        } else {
          saveToHistory();
        }
      };
    } else {
      // White background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // If we have drawing data, load it
      if (drawingData && drawingData.imageUrl) {
        const drawingImg = new Image();
        drawingImg.src = drawingData.imageUrl;
        drawingImg.onload = () => {
          ctx.drawImage(drawingImg, 0, 0, canvas.width, canvas.height);
        };
      } else {
        saveToHistory();
      }
    }
  }, [drawingSettings.canvasWidth, drawingSettings.canvasHeight, drawingSettings.backgroundImage, drawingData]);

  // Handle tool change
  const handleToolChange = (tool) => {
    if (readOnly) return;
    setCurrentTool(tool);
  };

  // Handle mouse down on canvas
  const handleMouseDown = (e) => {
    if (readOnly) return;
    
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
    if (!isDrawing || readOnly) return;
    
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
    if (!isDrawing || readOnly) return;
    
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
    saveDrawing();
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
    if (readOnly) return;
    
    if (historyIndexRef.current > 0) {
      historyIndexRef.current--;
      loadFromHistory();
    }
  };

  // Redo last undone action
  const handleRedo = () => {
    if (readOnly) return;
    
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
      saveDrawing();
    };
  };

  // Clear the canvas
  const clearCanvas = () => {
    if (readOnly) return;
    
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
        saveDrawing();
      };
    } else {
      // White background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      saveToHistory();
      saveDrawing();
    }
  };

  // Save the drawing and send to parent component
  const saveDrawing = () => {
    const canvas = canvasRef.current;
    if (!canvas || readOnly) return;
    
    const imageUrl = canvas.toDataURL();
    const svgData = ''; // In a real implementation, we might convert to SVG
    
    const newDrawingData = {
      svgData,
      imageUrl
    };
    
    setDrawingData(newDrawingData);
    
    // Send answer to parent component
    if (onAnswer) {
      onAnswer({
        drawingAnswer: newDrawingData
      });
    }
  };

  return (
    <div className="drawing-question">
      <Card className="mb-3">
        <Card.Body>
          {!readOnly && (
            <div className="drawing-toolbar mb-3">
              {drawingSettings.availableTools.includes('pen') && (
                <Button 
                  variant={currentTool === 'pen' ? 'primary' : 'outline-secondary'}
                  onClick={() => handleToolChange('pen')}
                  className="drawing-tool-btn"
                  title="Pen Tool"
                  disabled={readOnly}
                >
                  <FaPencilAlt />
                  <div className="tool-label">Pen</div>
                </Button>
              )}
              
              {drawingSettings.availableTools.includes('line') && (
                <Button 
                  variant={currentTool === 'line' ? 'primary' : 'outline-secondary'}
                  onClick={() => handleToolChange('line')}
                  className="drawing-tool-btn"
                  title="Line Tool"
                  disabled={readOnly}
                >
                  <FaSlash />
                  <div className="tool-label">Line</div>
                </Button>
              )}
              
              {drawingSettings.availableTools.includes('rectangle') && (
                <Button 
                  variant={currentTool === 'rectangle' ? 'primary' : 'outline-secondary'}
                  onClick={() => handleToolChange('rectangle')}
                  className="drawing-tool-btn"
                  title="Rectangle Tool"
                  disabled={readOnly}
                >
                  <FaSquare />
                  <div className="tool-label">Rectangle</div>
                </Button>
              )}
              
              {drawingSettings.availableTools.includes('circle') && (
                <Button 
                  variant={currentTool === 'circle' ? 'primary' : 'outline-secondary'}
                  onClick={() => handleToolChange('circle')}
                  className="drawing-tool-btn"
                  title="Circle Tool"
                  disabled={readOnly}
                >
                  <FaCircle />
                  <div className="tool-label">Circle</div>
                </Button>
              )}
              
              {drawingSettings.availableTools.includes('eraser') && (
                <Button 
                  variant={currentTool === 'eraser' ? 'primary' : 'outline-secondary'}
                  onClick={() => handleToolChange('eraser')}
                  className="drawing-tool-btn"
                  title="Eraser Tool"
                  disabled={readOnly}
                >
                  <FaEraser />
                  <div className="tool-label">Eraser</div>
                </Button>
              )}
              
              {drawingSettings.availableTools.includes('text') && (
                <Button 
                  variant={currentTool === 'text' ? 'primary' : 'outline-secondary'}
                  onClick={() => handleToolChange('text')}
                  className="drawing-tool-btn"
                  title="Text Tool"
                  disabled={readOnly}
                >
                  <FaFont />
                  <div className="tool-label">Text</div>
                </Button>
              )}
              
              <div className="ms-3 d-flex align-items-center">
                <Form.Label className="me-2 mb-0">Color:</Form.Label>
                <Form.Control 
                  type="color"
                  value={brushColor}
                  onChange={(e) => setBrushColor(e.target.value)}
                  className="color-picker"
                  title="Choose color"
                  disabled={readOnly}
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
                  disabled={readOnly}
                />
                <span className="ms-2">{brushSize}px</span>
              </div>
              
              <div className="ms-auto">
                <Button 
                  variant="outline-secondary"
                  onClick={handleUndo}
                  className="me-1"
                  title="Undo"
                  disabled={readOnly}
                >
                  <FaUndo />
                </Button>
                <Button 
                  variant="outline-secondary"
                  onClick={handleRedo}
                  className="me-1"
                  title="Redo"
                  disabled={readOnly}
                >
                  <FaRedo />
                </Button>
                <Button 
                  variant="outline-danger"
                  onClick={clearCanvas}
                  title="Clear Canvas"
                  disabled={readOnly}
                >
                  <FaTrash />
                </Button>
              </div>
            </div>
          )}
          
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
                if (isDrawing && !readOnly) {
                  setIsDrawing(false);
                  saveToHistory();
                  saveDrawing();
                }
              }}
              style={{ cursor: readOnly ? 'default' : 'crosshair' }}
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
          
          {drawingSettings.scoringCriteria && (
            <div className="scoring-criteria mt-3">
              <h6>Scoring Criteria:</h6>
              <p className="mb-0">{drawingSettings.scoringCriteria}</p>
            </div>
          )}
          
          {readOnly && drawingData && drawingData.instructorFeedback && (
            <div className="instructor-feedback mt-3 p-3 border rounded bg-light">
              <h6>Instructor Feedback:</h6>
              <p className="mb-0">{drawingData.instructorFeedback}</p>
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
};

export default DrawingQuestion;
