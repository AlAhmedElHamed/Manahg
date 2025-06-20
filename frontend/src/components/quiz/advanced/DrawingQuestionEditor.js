import React, { useState, useRef, useEffect } from 'react';
import { Form, Button, Alert, Card, Row, Col } from 'react-bootstrap';
import { SketchField, Tools } from 'react-sketch';
import { CompactPicker } from 'react-color';
import './DrawingQuestionEditor.css';

const DrawingQuestionEditor = ({ question, onSave, onCancel }) => {
  const [questionData, setQuestionData] = useState({
    text: question?.text || '',
    drawingPrompt: question?.drawingPrompt || '',
    drawingSolution: question?.drawingSolution || '',
    imageUrl: question?.imageUrl || '',
    points: question?.points || 5,
    timeLimit: question?.timeLimit || 300,
    required: question?.required !== undefined ? question.required : true
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(question?.imageUrl || '');
  const [currentTool, setCurrentTool] = useState(Tools.Pencil);
  const [lineColor, setLineColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(3);
  const [showSolution, setShowSolution] = useState(false);

  const sketchRef = useRef(null);
  const solutionRef = useRef(null);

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

  // Change drawing tool
  const changeTool = (tool) => {
    setCurrentTool(tool);
  };

  // Change line color
  const changeColor = (color) => {
    setLineColor(color.hex);
  };

  // Change line width
  const changeLineWidth = (e) => {
    setLineWidth(parseInt(e.target.value, 10));
  };

  // Clear canvas
  const clearCanvas = () => {
    if (sketchRef.current) {
      sketchRef.current.clear();
    }
  };

  // Clear solution canvas
  const clearSolution = () => {
    if (solutionRef.current) {
      solutionRef.current.clear();
    }
  };

  // Undo last action
  const undo = () => {
    if (sketchRef.current) {
      sketchRef.current.undo();
    }
  };

  // Redo last action
  const redo = () => {
    if (sketchRef.current) {
      sketchRef.current.redo();
    }
  };

  // Toggle solution visibility
  const toggleSolution = () => {
    setShowSolution(!showSolution);
  };

  // Save drawing question
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Validate required fields
      if (!questionData.text.trim()) {
        throw new Error('Question text is required');
      }

      if (!questionData.drawingPrompt.trim()) {
        throw new Error('Drawing prompt is required');
      }

      // Get drawing solution as data URL
      let drawingSolution = '';
      if (solutionRef.current) {
        drawingSolution = solutionRef.current.toDataURL();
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
        drawingSolution,
        type: 'drawing'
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
    <div className="drawing-editor">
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
                    min="30"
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
                rows={2}
                name="text"
                value={questionData.text}
                onChange={handleChange}
                placeholder="Enter your question here"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Drawing Prompt</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="drawingPrompt"
                value={questionData.drawingPrompt}
                onChange={handleChange}
                placeholder="Provide instructions for what the student should draw"
              />
            </Form.Group>
            
            <Form.Group className="mb-4">
              <Form.Label>Reference Image (optional)</Form.Label>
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
                    alt="Reference" 
                    style={{ maxWidth: '100%', maxHeight: '200px' }} 
                  />
                </div>
              )}
            </Form.Group>
          </Card.Body>
        </Card>
        
        <Card className="mb-4">
          <Card.Header className="d-flex justify-content-between align-items-center">
            <span>Drawing Solution (for grading reference)</span>
            <Button 
              variant="outline-primary" 
              size="sm"
              onClick={toggleSolution}
            >
              {showSolution ? 'Hide Solution' : 'Show Solution'}
            </Button>
          </Card.Header>
          {showSolution && (
            <Card.Body>
              <div className="drawing-tools mb-3">
                <div className="tool-group">
                  <Button 
                    variant={currentTool === Tools.Pencil ? 'primary' : 'outline-secondary'}
                    onClick={() => changeTool(Tools.Pencil)}
                    className="me-2"
                  >
                    Pencil
                  </Button>
                  <Button 
                    variant={currentTool === Tools.Line ? 'primary' : 'outline-secondary'}
                    onClick={() => changeTool(Tools.Line)}
                    className="me-2"
                  >
                    Line
                  </Button>
                  <Button 
                    variant={currentTool === Tools.Rectangle ? 'primary' : 'outline-secondary'}
                    onClick={() => changeTool(Tools.Rectangle)}
                    className="me-2"
                  >
                    Rectangle
                  </Button>
                  <Button 
                    variant={currentTool === Tools.Circle ? 'primary' : 'outline-secondary'}
                    onClick={() => changeTool(Tools.Circle)}
                    className="me-2"
                  >
                    Circle
                  </Button>
                </div>
                
                <div className="tool-group">
                  <Button 
                    variant="outline-secondary"
                    onClick={undo}
                    className="me-2"
                  >
                    Undo
                  </Button>
                  <Button 
                    variant="outline-secondary"
                    onClick={redo}
                    className="me-2"
                  >
                    Redo
                  </Button>
                  <Button 
                    variant="outline-danger"
                    onClick={clearSolution}
                  >
                    Clear
                  </Button>
                </div>
              </div>
              
              <div className="color-picker-container mb-3">
                <div className="d-flex align-items-center">
                  <span className="me-2">Color:</span>
                  <div 
                    className="color-preview" 
                    style={{ 
                      backgroundColor: lineColor,
                      width: '30px',
                      height: '30px',
                      borderRadius: '4px',
                      border: '1px solid #ccc'
                    }}
                  ></div>
                </div>
                <div className="mt-2">
                  <CompactPicker 
                    color={lineColor}
                    onChangeComplete={changeColor}
                  />
                </div>
              </div>
              
              <div className="line-width-container mb-3">
                <Form.Label>Line Width: {lineWidth}px</Form.Label>
                <Form.Range
                  min="1"
                  max="20"
                  value={lineWidth}
                  onChange={changeLineWidth}
                />
              </div>
              
              <div className="sketch-container" style={{ border: '1px solid #ccc' }}>
                <SketchField
                  ref={solutionRef}
                  width="100%"
                  height="400px"
                  tool={currentTool}
                  lineColor={lineColor}
                  lineWidth={lineWidth}
                  backgroundColor="white"
                />
              </div>
            </Card.Body>
          )}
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

export default DrawingQuestionEditor;
