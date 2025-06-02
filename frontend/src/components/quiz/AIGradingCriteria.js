import React, { useState, useEffect } from 'react';
import { 
  Card, Form, Button, Alert, Spinner, 
  Table, Modal, Row, Col, InputGroup
} from 'react-bootstrap';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { useTranslation } from 'react-i18next';
import './AIGradingCriteria.css';

/**
 * AI Grading Criteria Component
 * 
 * Allows instructors to configure AI grading criteria for essay and short answer questions
 */
const AIGradingCriteria = ({ question, onSave, maxPoints }) => {
  const { t } = useTranslation();
  const [criteria, setCriteria] = useState({
    keyPoints: [],
    rubric: [],
    sampleAnswers: []
  });
  
  const [newKeyPoint, setNewKeyPoint] = useState('');
  const [showRubricModal, setShowRubricModal] = useState(false);
  const [showSampleModal, setShowSampleModal] = useState(false);
  const [currentRubric, setCurrentRubric] = useState({
    criterion: '',
    description: '',
    weight: 1,
    maxScore: 0
  });
  const [currentSample, setCurrentSample] = useState({
    text: '',
    score: 0,
    explanation: ''
  });
  const [editIndex, setEditIndex] = useState(-1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Load existing criteria if available
  useEffect(() => {
    if (question && question.aiGradingCriteria) {
      setCriteria({
        keyPoints: question.aiGradingCriteria.keyPoints || [],
        rubric: question.aiGradingCriteria.rubric || [],
        sampleAnswers: question.aiGradingCriteria.sampleAnswers || []
      });
    }
  }, [question]);
  
  // Handle drag and drop reordering
  const handleDragEnd = (result, listName) => {
    if (!result.destination) return;
    
    const items = Array.from(criteria[listName]);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    
    setCriteria({
      ...criteria,
      [listName]: items
    });
  };
  
  // Add a key point
  const handleAddKeyPoint = () => {
    if (!newKeyPoint.trim()) return;
    
    setCriteria({
      ...criteria,
      keyPoints: [...criteria.keyPoints, newKeyPoint.trim()]
    });
    
    setNewKeyPoint('');
  };
  
  // Remove a key point
  const handleRemoveKeyPoint = (index) => {
    const updatedKeyPoints = [...criteria.keyPoints];
    updatedKeyPoints.splice(index, 1);
    
    setCriteria({
      ...criteria,
      keyPoints: updatedKeyPoints
    });
  };
  
  // Open rubric modal for adding/editing
  const handleOpenRubricModal = (index = -1) => {
    if (index >= 0) {
      setCurrentRubric(criteria.rubric[index]);
      setEditIndex(index);
    } else {
      setCurrentRubric({
        criterion: '',
        description: '',
        weight: 1,
        maxScore: Math.round(maxPoints / (criteria.rubric.length + 1))
      });
      setEditIndex(-1);
    }
    
    setShowRubricModal(true);
  };
  
  // Save rubric item
  const handleSaveRubric = () => {
    if (!currentRubric.criterion.trim() || !currentRubric.description.trim()) {
      return;
    }
    
    let updatedRubric = [...criteria.rubric];
    
    if (editIndex >= 0) {
      updatedRubric[editIndex] = currentRubric;
    } else {
      updatedRubric.push(currentRubric);
    }
    
    setCriteria({
      ...criteria,
      rubric: updatedRubric
    });
    
    setShowRubricModal(false);
  };
  
  // Remove a rubric item
  const handleRemoveRubric = (index) => {
    const updatedRubric = [...criteria.rubric];
    updatedRubric.splice(index, 1);
    
    setCriteria({
      ...criteria,
      rubric: updatedRubric
    });
  };
  
  // Open sample answer modal for adding/editing
  const handleOpenSampleModal = (index = -1) => {
    if (index >= 0) {
      setCurrentSample(criteria.sampleAnswers[index]);
      setEditIndex(index);
    } else {
      setCurrentSample({
        text: '',
        score: 0,
        explanation: ''
      });
      setEditIndex(-1);
    }
    
    setShowSampleModal(true);
  };
  
  // Save sample answer
  const handleSaveSample = () => {
    if (!currentSample.text.trim() || !currentSample.explanation.trim()) {
      return;
    }
    
    let updatedSamples = [...criteria.sampleAnswers];
    
    if (editIndex >= 0) {
      updatedSamples[editIndex] = currentSample;
    } else {
      updatedSamples.push(currentSample);
    }
    
    setCriteria({
      ...criteria,
      sampleAnswers: updatedSamples
    });
    
    setShowSampleModal(false);
  };
  
  // Remove a sample answer
  const handleRemoveSample = (index) => {
    const updatedSamples = [...criteria.sampleAnswers];
    updatedSamples.splice(index, 1);
    
    setCriteria({
      ...criteria,
      sampleAnswers: updatedSamples
    });
  };
  
  // Save all criteria
  const handleSave = () => {
    setSaving(true);
    setError('');
    setSuccess('');
    
    try {
      // Validate criteria
      if (criteria.rubric.length === 0) {
        setError('Please add at least one rubric item');
        setSaving(false);
        return;
      }
      
      // Calculate total weight to ensure it adds up to 100%
      const totalWeight = criteria.rubric.reduce((sum, item) => sum + parseFloat(item.weight), 0);
      
      // Normalize weights if needed
      if (Math.abs(totalWeight - 1) > 0.01) {
        const normalizedRubric = criteria.rubric.map(item => ({
          ...item,
          weight: parseFloat((parseFloat(item.weight) / totalWeight).toFixed(2))
        }));
        
        setCriteria({
          ...criteria,
          rubric: normalizedRubric
        });
      }
      
      onSave(criteria);
      setSuccess('AI grading criteria saved successfully');
    } catch (err) {
      setError('Failed to save AI grading criteria');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };
  
  return (
    <div className="ai-grading-criteria">
      <Card className="mb-4">
        <Card.Header>
          <h4 className="mb-0">
            <i className="fas fa-robot me-2"></i>
            AI Grading Criteria
          </h4>
        </Card.Header>
        
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          
          <Alert variant="info" className="mb-4">
            <div className="d-flex">
              <div className="me-3">
                <i className="fas fa-info-circle fa-2x"></i>
              </div>
              <div>
                <h5>How AI Grading Works</h5>
                <p className="mb-0">
                  Configure the criteria below to help the AI accurately grade student responses. 
                  The more detailed your criteria, the more accurate the AI grading will be.
                </p>
              </div>
            </div>
          </Alert>
          
          <div className="criteria-section">
            <h5>Key Points</h5>
            <p className="text-muted">
              List important concepts, arguments, or facts that should be included in a good answer.
            </p>
            
            <div className="key-points-container">
              <InputGroup className="mb-3">
                <Form.Control
                  placeholder="Enter a key point..."
                  value={newKeyPoint}
                  onChange={(e) => setNewKeyPoint(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddKeyPoint()}
                />
                <Button 
                  variant="outline-primary" 
                  onClick={handleAddKeyPoint}
                >
                  <i className="fas fa-plus"></i> Add
                </Button>
              </InputGroup>
              
              <DragDropContext onDragEnd={(result) => handleDragEnd(result, 'keyPoints')}>
                <Droppable droppableId="keyPointsList">
                  {(provided) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className="key-points-list"
                    >
                      {criteria.keyPoints.map((point, index) => (
                        <Draggable key={`point-${index}`} draggableId={`point-${index}`} index={index}>
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className="key-point-item"
                            >
                              <span className="key-point-text">{point}</span>
                              <Button 
                                variant="link" 
                                className="key-point-remove"
                                onClick={() => handleRemoveKeyPoint(index)}
                              >
                                <i className="fas fa-times"></i>
                              </Button>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
              
              {criteria.keyPoints.length === 0 && (
                <div className="text-center text-muted py-3">
                  No key points added yet. Add some key points to help the AI grade more accurately.
                </div>
              )}
            </div>
          </div>
          
          <div className="criteria-section">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5>Grading Rubric</h5>
                <p className="text-muted mb-0">
                  Define specific criteria and their weights for grading responses.
                </p>
              </div>
              
              <Button 
                variant="primary" 
                onClick={() => handleOpenRubricModal()}
              >
                <i className="fas fa-plus me-1"></i> Add Criterion
              </Button>
            </div>
            
            {criteria.rubric.length > 0 ? (
              <Table responsive className="rubric-table">
                <thead>
                  <tr>
                    <th style={{ width: '5%' }}>#</th>
                    <th style={{ width: '25%' }}>Criterion</th>
                    <th style={{ width: '40%' }}>Description</th>
                    <th style={{ width: '10%' }}>Weight</th>
                    <th style={{ width: '10%' }}>Max Score</th>
                    <th style={{ width: '10%' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {criteria.rubric.map((item, index) => (
                    <tr key={`rubric-${index}`}>
                      <td>{index + 1}</td>
                      <td>{item.criterion}</td>
                      <td>
                        <div className="description-cell">
                          {item.description}
                        </div>
                      </td>
                      <td>{(item.weight * 100).toFixed(0)}%</td>
                      <td>{item.maxScore}</td>
                      <td>
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          className="me-1"
                          onClick={() => handleOpenRubricModal(index)}
                        >
                          <i className="fas fa-edit"></i>
                        </Button>
                        <Button 
                          variant="outline-danger" 
                          size="sm"
                          onClick={() => handleRemoveRubric(index)}
                        >
                          <i className="fas fa-trash"></i>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            ) : (
              <div className="text-center text-muted py-3">
                No rubric items added yet. Add at least one criterion to enable AI grading.
              </div>
            )}
          </div>
          
          <div className="criteria-section">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5>Sample Answers (Optional)</h5>
                <p className="text-muted mb-0">
                  Provide example answers with scores to calibrate the AI grading.
                </p>
              </div>
              
              <Button 
                variant="primary" 
                onClick={() => handleOpenSampleModal()}
              >
                <i className="fas fa-plus me-1"></i> Add Sample
              </Button>
            </div>
            
            {criteria.sampleAnswers.length > 0 ? (
              <div className="sample-answers-list">
                {criteria.sampleAnswers.map((sample, index) => (
                  <Card key={`sample-${index}`} className="sample-card mb-3">
                    <Card.Header className="d-flex justify-content-between align-items-center">
                      <div>
                        <span className="sample-score">Score: {sample.score}</span> 
                        <span className="text-muted">/ {maxPoints}</span>
                      </div>
                      <div>
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          className="me-1"
                          onClick={() => handleOpenSampleModal(index)}
                        >
                          <i className="fas fa-edit"></i>
                        </Button>
                        <Button 
                          variant="outline-danger" 
                          size="sm"
                          onClick={() => handleRemoveSample(index)}
                        >
                          <i className="fas fa-trash"></i>
                        </Button>
                      </div>
                    </Card.Header>
                    <Card.Body>
                      <div className="sample-text mb-3">
                        {sample.text}
                      </div>
                      <div className="sample-explanation">
                        <strong>Explanation:</strong> {sample.explanation}
                      </div>
                    </Card.Body>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center text-muted py-3">
                No sample answers added yet. Adding samples helps the AI understand your grading expectations.
              </div>
            )}
          </div>
        </Card.Body>
        
        <Card.Footer>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              {criteria.rubric.length === 0 && (
                <Alert variant="warning" className="mb-0 py-2 px-3 d-inline-block">
                  <i className="fas fa-exclamation-triangle me-2"></i>
                  At least one rubric item is required
                </Alert>
              )}
            </div>
            
            <Button 
              variant="primary" 
              onClick={handleSave}
              disabled={saving || criteria.rubric.length === 0}
            >
              {saving ? (
                <>
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    role="status"
                    aria-hidden="true"
                    className="me-2"
                  />
                  Saving...
                </>
              ) : (
                'Save Criteria'
              )}
            </Button>
          </div>
        </Card.Footer>
      </Card>
      
      {/* Rubric Modal */}
      <Modal
        show={showRubricModal}
        onHide={() => setShowRubricModal(false)}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title>{editIndex >= 0 ? 'Edit Criterion' : 'Add Criterion'}</Modal.Title>
        </Modal.Header>
        
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Criterion Name</Form.Label>
              <Form.Control
                type="text"
                value={currentRubric.criterion}
                onChange={(e) => setCurrentRubric({ ...currentRubric, criterion: e.target.value })}
                placeholder="e.g., Content Knowledge, Organization, Grammar"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={currentRubric.description}
                onChange={(e) => setCurrentRubric({ ...currentRubric, description: e.target.value })}
                placeholder="Describe what to look for when evaluating this criterion..."
              />
            </Form.Group>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Weight (%)</Form.Label>
                  <InputGroup>
                    <Form.Control
                      type="number"
                      min="1"
                      max="100"
                      value={Math.round(currentRubric.weight * 100)}
                      onChange={(e) => setCurrentRubric({ 
                        ...currentRubric, 
                        weight: parseFloat((parseInt(e.target.value) / 100).toFixed(2))
                      })}
                    />
                    <InputGroup.Text>%</InputGroup.Text>
                  </InputGroup>
                  <Form.Text className="text-muted">
                    Percentage weight in the total score
                  </Form.Text>
                </Form.Group>
              </Col>
              
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Maximum Score</Form.Label>
                  <Form.Control
                    type="number"
                    min="0"
                    step="0.5"
                    max={maxPoints}
                    value={currentRubric.maxScore}
                    onChange={(e) => setCurrentRubric({ 
                      ...currentRubric, 
                      maxScore: parseFloat(e.target.value)
                    })}
                  />
                  <Form.Text className="text-muted">
                    Maximum points for this criterion
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRubricModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSaveRubric}
            disabled={!currentRubric.criterion.trim() || !currentRubric.description.trim()}
          >
            Save
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Sample Answer Modal */}
      <Modal
        show={showSampleModal}
        onHide={() => setShowSampleModal(false)}
        backdrop="static"
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>{editIndex >= 0 ? 'Edit Sample Answer' : 'Add Sample Answer'}</Modal.Title>
        </Modal.Header>
        
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Sample Answer Text</Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                value={currentSample.text}
                onChange={(e) => setCurrentSample({ ...currentSample, text: e.target.value })}
                placeholder="Enter a sample student answer..."
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Score</Form.Label>
              <Form.Control
                type="number"
                min="0"
                step="0.5"
                max={maxPoints}
                value={currentSample.score}
                onChange={(e) => setCurrentSample({ 
                  ...currentSample, 
                  score: parseFloat(e.target.value)
                })}
              />
              <Form.Text className="text-muted">
                Score out of {maxPoints} points
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Explanation</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={currentSample.explanation}
                onChange={(e) => setCurrentSample({ ...currentSample, explanation: e.target.value })}
                placeholder="Explain why this answer received this score..."
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowSampleModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSaveSample}
            disabled={!currentSample.text.trim() || !currentSample.explanation.trim()}
          >
            Save
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default AIGradingCriteria;
