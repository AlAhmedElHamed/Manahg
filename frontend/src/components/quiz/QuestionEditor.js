import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './QuestionEditor.css';
import { 
  Form, 
  Button, 
  Alert, 
  Card, 
  Row, 
  Col, 
  InputGroup, 
  FormControl 
} from 'react-bootstrap';

const QuestionEditor = ({ quizId, question, onSave, onCancel }) => {
  const [questionData, setQuestionData] = useState({
    id: question?.id || null,
    quizId: quizId,
    type: question?.type || 'multiple_choice',
    text: question?.text || '',
    options: question?.options || [
      { id: 1, text: '', isCorrect: false },
      { id: 2, text: '', isCorrect: false },
      { id: 3, text: '', isCorrect: false },
      { id: 4, text: '', isCorrect: false }
    ],
    explanation: question?.explanation || '',
    points: question?.points || 1,
    timeLimit: question?.timeLimit || 60,
    required: question?.required !== undefined ? question.required : true,
    matchingPairs: question?.matchingPairs || [
      { id: 1, left: '', right: '' },
      { id: 2, left: '', right: '' }
    ],
    blanks: question?.blanks || [
      { id: 1, position: 1, answer: '' }
    ],
    correctSequence: question?.correctSequence || [],
    sequenceOptions: question?.sequenceOptions || [
      { id: 1, text: '' },
      { id: 2, text: '' },
      { id: 3, text: '' }
    ],
    hotspots: question?.hotspots || [],
    imageUrl: question?.imageUrl || '',
    drawingPrompt: question?.drawingPrompt || '',
    drawingSolution: question?.drawingSolution || '',
    dragDropZones: question?.dragDropZones || [],
    dragDropItems: question?.dragDropItems || []
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(question?.imageUrl || '');

  // Handle form field changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setQuestionData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Handle option text change
  const handleOptionChange = (index, field, value) => {
    setQuestionData(prev => {
      const updatedOptions = [...prev.options];
      updatedOptions[index] = {
        ...updatedOptions[index],
        [field]: field === 'isCorrect' ? value : value
      };
      return {
        ...prev,
        options: updatedOptions
      };
    });
  };

  // Add a new option
  const addOption = () => {
    setQuestionData(prev => ({
      ...prev,
      options: [
        ...prev.options,
        { id: prev.options.length + 1, text: '', isCorrect: false }
      ]
    }));
  };

  // Remove an option
  const removeOption = (index) => {
    if (questionData.options.length <= 2) {
      setError('Questions must have at least 2 options');
      return;
    }
    
    setQuestionData(prev => ({
      ...prev,
      options: prev.options.filter((_, i) => i !== index)
    }));
  };

  // Handle matching pair change
  const handlePairChange = (index, field, value) => {
    setQuestionData(prev => {
      const updatedPairs = [...prev.matchingPairs];
      updatedPairs[index] = {
        ...updatedPairs[index],
        [field]: value
      };
      return {
        ...prev,
        matchingPairs: updatedPairs
      };
    });
  };

  // Add a new matching pair
  const addPair = () => {
    setQuestionData(prev => ({
      ...prev,
      matchingPairs: [
        ...prev.matchingPairs,
        { id: prev.matchingPairs.length + 1, left: '', right: '' }
      ]
    }));
  };

  // Remove a matching pair
  const removePair = (index) => {
    if (questionData.matchingPairs.length <= 2) {
      setError('Matching questions must have at least 2 pairs');
      return;
    }
    
    setQuestionData(prev => ({
      ...prev,
      matchingPairs: prev.matchingPairs.filter((_, i) => i !== index)
    }));
  };

  // Handle fill-in-the-blank change
  const handleBlankChange = (index, field, value) => {
    setQuestionData(prev => {
      const updatedBlanks = [...prev.blanks];
      updatedBlanks[index] = {
        ...updatedBlanks[index],
        [field]: field === 'position' ? parseInt(value, 10) : value
      };
      
      return {
        ...prev,
        blanks: updatedBlanks
      };
    });
  };

  // Add a new blank
  const addBlank = () => {
    setQuestionData(prev => ({
      ...prev,
      blanks: [
        ...prev.blanks,
        { id: prev.blanks.length + 1, position: prev.blanks.length + 1, answer: '' }
      ]
    }));
  };

  // Remove a blank
  const removeBlank = (index) => {
    if (questionData.blanks.length <= 1) {
      setError('Fill-in-the-blank questions must have at least 1 blank');
      return;
    }
    
    setQuestionData(prev => ({
      ...prev,
      blanks: prev.blanks.filter((_, i) => i !== index)
    }));
  };

  // Handle sequence option change
  const handleSequenceOptionChange = (index, value) => {
    setQuestionData(prev => {
      const updatedOptions = [...prev.sequenceOptions];
      updatedOptions[index] = {
        ...updatedOptions[index],
        text: value
      };
      return {
        ...prev,
        sequenceOptions: updatedOptions
      };
    });
  };

  // Add a new sequence option
  const addSequenceOption = () => {
    setQuestionData(prev => ({
      ...prev,
      sequenceOptions: [
        ...prev.sequenceOptions,
        { id: prev.sequenceOptions.length + 1, text: '' }
      ]
    }));
  };

  // Remove a sequence option
  const removeSequenceOption = (index) => {
    if (questionData.sequenceOptions.length <= 2) {
      setError('Sequence questions must have at least 2 options');
      return;
    }
    
    setQuestionData(prev => ({
      ...prev,
      sequenceOptions: prev.sequenceOptions.filter((_, i) => i !== index)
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

  // Save question
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Validate based on question type
      if (questionData.type === 'multiple_choice' || questionData.type === 'multiple_answer') {
        const hasCorrectOption = questionData.options.some(option => option.isCorrect);
        if (!hasCorrectOption) {
          throw new Error('Please select at least one correct answer');
        }
      }

      // Upload image if present
      let imageUrl = questionData.imageUrl;
      if (imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        const response = await axios.post('/api/upload-image', formData);
        imageUrl = response.data.url;
      }

      // Prepare data for saving
      const dataToSave = {
        ...questionData,
        imageUrl
      };

      // Call the onSave callback with the prepared data
      onSave(dataToSave);
    } catch (err) {
      setError(err.message || 'Failed to save question');
    } finally {
      setLoading(false);
    }
  };

  // Render form based on question type
  const renderQuestionForm = () => {
    switch (questionData.type) {
      case 'multiple_choice':
      case 'multiple_answer':
        return (
          <div className="options-container">
            {questionData.options.map((option, index) => (
              <div key={option.id} className="option-item">
                <InputGroup className="mb-3">
                  <InputGroup.Checkbox 
                    checked={option.isCorrect}
                    onChange={(e) => handleOptionChange(index, 'isCorrect', e.target.checked)}
                    aria-label="Correct answer"
                  />
                  <FormControl
                    placeholder="Option text"
                    value={option.text}
                    onChange={(e) => handleOptionChange(index, 'text', e.target.value)}
                  />
                  <Button 
                    variant="outline-danger" 
                    onClick={() => removeOption(index)}
                  >
                    Remove
                  </Button>
                </InputGroup>
              </div>
            ))}
            <Button variant="outline-primary" onClick={addOption}>
              Add Option
            </Button>
          </div>
        );
      
      case 'matching':
        return (
          <div className="matching-container">
            {questionData.matchingPairs.map((pair, index) => (
              <Row key={pair.id} className="mb-3">
                <Col>
                  <FormControl
                    placeholder="Left item"
                    value={pair.left}
                    onChange={(e) => handlePairChange(index, 'left', e.target.value)}
                  />
                </Col>
                <Col>
                  <FormControl
                    placeholder="Right item"
                    value={pair.right}
                    onChange={(e) => handlePairChange(index, 'right', e.target.value)}
                  />
                </Col>
                <Col xs="auto">
                  <Button 
                    variant="outline-danger" 
                    onClick={() => removePair(index)}
                  >
                    Remove
                  </Button>
                </Col>
              </Row>
            ))}
            <Button variant="outline-primary" onClick={addPair}>
              Add Pair
            </Button>
          </div>
        );
      
      case 'fill_in_blank':
        return (
          <div className="blanks-container">
            <Form.Group className="mb-3">
              <Form.Label>Question Text (use [blank] to indicate blank positions)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="text"
                value={questionData.text}
                onChange={handleChange}
                placeholder="Example: The capital of France is [blank]."
              />
            </Form.Group>
            
            {questionData.blanks.map((blank, index) => (
              <Row key={blank.id} className="mb-3">
                <Col xs={3}>
                  <FormControl
                    type="number"
                    placeholder="Position"
                    value={blank.position}
                    onChange={(e) => handleBlankChange(index, 'position', e.target.value)}
                  />
                </Col>
                <Col>
                  <FormControl
                    placeholder="Correct answer"
                    value={blank.answer}
                    onChange={(e) => handleBlankChange(index, 'answer', e.target.value)}
                  />
                </Col>
                <Col xs="auto">
                  <Button 
                    variant="outline-danger" 
                    onClick={() => removeBlank(index)}
                  >
                    Remove
                  </Button>
                </Col>
              </Row>
            ))}
            <Button variant="outline-primary" onClick={addBlank}>
              Add Blank
            </Button>
          </div>
        );
      
      case 'sequence':
        return (
          <div className="sequence-container">
            {questionData.sequenceOptions.map((option, index) => (
              <InputGroup key={option.id} className="mb-3">
                <InputGroup.Text>{index + 1}</InputGroup.Text>
                <FormControl
                  placeholder="Sequence item"
                  value={option.text}
                  onChange={(e) => handleSequenceOptionChange(index, e.target.value)}
                />
                <Button 
                  variant="outline-danger" 
                  onClick={() => removeSequenceOption(index)}
                >
                  Remove
                </Button>
              </InputGroup>
            ))}
            <Button variant="outline-primary" onClick={addSequenceOption}>
              Add Sequence Item
            </Button>
          </div>
        );
      
      case 'true_false':
        return (
          <div className="true-false-container">
            <Form.Check
              type="radio"
              id="true-option"
              name="truefalse"
              label="True"
              checked={questionData.options[0]?.isCorrect}
              onChange={() => {
                setQuestionData(prev => ({
                  ...prev,
                  options: [
                    { id: 1, text: 'True', isCorrect: true },
                    { id: 2, text: 'False', isCorrect: false }
                  ]
                }));
              }}
              className="mb-2"
            />
            <Form.Check
              type="radio"
              id="false-option"
              name="truefalse"
              label="False"
              checked={questionData.options[1]?.isCorrect}
              onChange={() => {
                setQuestionData(prev => ({
                  ...prev,
                  options: [
                    { id: 1, text: 'True', isCorrect: false },
                    { id: 2, text: 'False', isCorrect: true }
                  ]
                }));
              }}
            />
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="question-editor">
      {error && <Alert variant="danger">{error}</Alert>}
      
      <Form onSubmit={handleSubmit}>
        <Card className="mb-4">
          <Card.Header>Question Settings</Card.Header>
          <Card.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Question Type</Form.Label>
                  <Form.Select
                    name="type"
                    value={questionData.type}
                    onChange={handleChange}
                  >
                    <option value="multiple_choice">Multiple Choice</option>
                    <option value="multiple_answer">Multiple Answer</option>
                    <option value="true_false">True/False</option>
                    <option value="fill_in_blank">Fill in the Blank</option>
                    <option value="matching">Matching</option>
                    <option value="sequence">Sequence</option>
                    <option value="hotspot">Hotspot</option>
                    <option value="drawing">Drawing</option>
                    <option value="drag_drop">Drag and Drop</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3}>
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
              <Col md={3}>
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
                placeholder="Enter your question here"
              />
            </Form.Group>
            
            <Form.Group className="mb-4">
              <Form.Label>Question Image (optional)</Form.Label>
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
                    style={{ maxWidth: '100%', maxHeight: '200px' }} 
                  />
                </div>
              )}
            </Form.Group>
            
            {renderQuestionForm()}
            
            <Form.Group className="mt-4">
              <Form.Label>Explanation (shown after answering)</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="explanation"
                value={questionData.explanation}
                onChange={handleChange}
                placeholder="Explain the correct answer"
              />
            </Form.Group>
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

export default QuestionEditor;
