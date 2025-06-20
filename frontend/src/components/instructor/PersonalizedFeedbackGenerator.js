import React, { useState } from 'react';
import { 
  Container, Row, Col, Card, Form, Button, 
  Spinner, Alert, Tabs, Tab
} from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './InstructorTools.css';
 


const PersonalizedFeedbackGenerator = () => {
  const { currentUser } = useAuth();
  
  // State for feedback generation
  const [studentName, setStudentName] = useState('');
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [score, setScore] = useState('');
  const [maxScore, setMaxScore] = useState('');
  const [strengths, setStrengths] = useState(['']);
  const [weaknesses, setWeaknesses] = useState(['']);
  const [improvementAreas, setImprovementAreas] = useState(['']);
  const [tone, setTone] = useState('encouraging');
  const [length, setLength] = useState('medium');
  
  // State for generated feedback
  const [generatedFeedback, setGeneratedFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Add field for strengths, weaknesses, or improvement areas
  const addField = (type) => {
    switch (type) {
      case 'strengths':
        setStrengths([...strengths, '']);
        break;
      case 'weaknesses':
        setWeaknesses([...weaknesses, '']);
        break;
      case 'improvements':
        setImprovementAreas([...improvementAreas, '']);
        break;
      default:
        break;
    }
  };
  
  // Remove field for strengths, weaknesses, or improvement areas
  const removeField = (type, index) => {
    switch(type) {
      case 'strengths':
        const updatedStrengths = [...strengths];
        updatedStrengths.splice(index, 1);
        setStrengths(updatedStrengths);
        break;
      case 'weaknesses':
        const updatedWeaknesses = [...weaknesses];
        updatedWeaknesses.splice(index, 1);
        setWeaknesses(updatedWeaknesses);
        break;
      case 'improvements':
        const updatedImprovements = [...improvementAreas];
        updatedImprovements.splice(index, 1);
        setImprovementAreas(updatedImprovements);
        break;
      default:
        break;
    }
  };
  
  // Handle field change for strengths, weaknesses, or improvement areas
  const handleFieldChange = (type, index, value) => {
    switch (type) {
      case 'strengths':
        const updatedStrengths = [...strengths];
        updatedStrengths[index] = value;
        setStrengths(updatedStrengths);
        break;
      case 'weaknesses':
        const updatedWeaknesses = [...weaknesses];
        updatedWeaknesses[index] = value;
        setWeaknesses(updatedWeaknesses);
        break;
      case 'improvements':
        const updatedImprovements = [...improvementAreas];
        updatedImprovements[index] = value;
        setImprovementAreas(updatedImprovements);
        break;
      default:
        break;
    }
  };
  
  // Generate feedback
  const generateFeedback = async (e) => {
    e.preventDefault();
    
    // Validate inputs
    if (!studentName || !assignmentTitle) {
      setError('Student name and assignment title are required');
      return;
    }
    
    setLoading(true);
    setError('');
    setSuccess('');
    setGeneratedFeedback('');
    
    try {
      // Filter out empty fields
      const filteredStrengths = strengths.filter(s => s.trim() !== '');
      const filteredWeaknesses = weaknesses.filter(w => w.trim() !== '');
      const filteredImprovements = improvementAreas.filter(i => i.trim() !== '');
      
      const response = await axios.post('/api/feedback-templates/generate-personalized', {
        studentName,
        assignmentTitle,
        score: score ? parseInt(score) : undefined,
        maxScore: maxScore ? parseInt(maxScore) : undefined,
        strengths: filteredStrengths,
        weaknesses: filteredWeaknesses,
        improvementAreas: filteredImprovements,
        tone,
        length
      });
      
      setGeneratedFeedback(response.data.feedback);
      setSuccess('Feedback generated successfully!');
    } catch (err) {
      console.error('Error generating feedback:', err);
      setError(err.response?.data?.message || 'Failed to generate feedback. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  // Reset form
  const resetForm = () => {
    setStudentName('');
    setAssignmentTitle('');
    setScore('');
    setMaxScore('');
    setStrengths(['']);
    setWeaknesses(['']);
    setImprovementAreas(['']);
    setTone('encouraging');
    setLength('medium');
    setGeneratedFeedback('');
    setError('');
    setSuccess('');
  };
  
  return (
    <Container className="py-4">
      <h1 className="mb-4">Personalized Feedback Generator</h1>
      
      <Row>
        <Col lg={12}>
          <Card className="mb-4">
            <Card.Body>
              <Tabs defaultActiveKey="generator" id="feedback-generator-tabs">
                <Tab eventKey="generator" title="Generate Feedback">
                  <Form onSubmit={generateFeedback} className="py-3">
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Student Name</Form.Label>
                          <Form.Control
                            type="text"
                            value={studentName}
                            onChange={(e) => setStudentName(e.target.value)}
                            placeholder="Enter student name"
                            required
                          />
                        </Form.Group>
                      </Col>
                      
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Assignment Title</Form.Label>
                          <Form.Control
                            type="text"
                            value={assignmentTitle}
                            onChange={(e) => setAssignmentTitle(e.target.value)}
                            placeholder="Enter assignment title"
                            required
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Score (Optional)</Form.Label>
                          <Form.Control
                            type="number"
                            value={score}
                            onChange={(e) => setScore(e.target.value)}
                            placeholder="Enter score"
                          />
                        </Form.Group>
                      </Col>
                      
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Max Score (Optional)</Form.Label>
                          <Form.Control
                            type="number"
                            value={maxScore}
                            onChange={(e) => setMaxScore(e.target.value)}
                            placeholder="Enter maximum score"
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <div className="mb-3">
                      <label className="form-label d-flex justify-content-between">
                        <span>Strengths</span>
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={() => addField('strengths')}
                          type="button"
                        >
                          <i className="fas fa-plus me-1"></i> Add Strength
                        </Button>
                      </label>
                      
                      {strengths.map((strength, index) => (
                        <div key={index} className="d-flex mb-2">
                          <Form.Control
                            type="text"
                            value={strength}
                            onChange={(e) => handleFieldChange('strengths', index, e.target.value)}
                            placeholder={`Strength ${index + 1}`}
                          />
                          
                          <Button 
                            variant="outline-danger" 
                            className="ms-2"
                            onClick={() => removeField('strengths', index)}
                            disabled={strengths.length === 1}
                            type="button"
                          >
                            <i className="fas fa-times"></i>
                          </Button>
                        </div>
                      ))}
                    </div>
                    
                    <div className="mb-3">
                      <label className="form-label d-flex justify-content-between">
                        <span>Areas Needing Improvement</span>
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={() => addField('weaknesses')}
                          type="button"
                        >
                          <i className="fas fa-plus me-1"></i> Add Area
                        </Button>
                      </label>
                      
                      {weaknesses.map((weakness, index) => (
                        <div key={index} className="d-flex mb-2">
                          <Form.Control
                            type="text"
                            value={weakness}
                            onChange={(e) => handleFieldChange('weaknesses', index, e.target.value)}
                            placeholder={`Area ${index + 1}`}
                          />
                          
                          <Button 
                            variant="outline-danger" 
                            className="ms-2"
                            onClick={() => removeField('weaknesses', index)}
                            disabled={weaknesses.length === 1}
                            type="button"
                          >
                            <i className="fas fa-times"></i>
                          </Button>
                        </div>
                      ))}
                    </div>
                    
                    <div className="mb-3">
                      <label className="form-label d-flex justify-content-between">
                        <span>Specific Improvement Suggestions</span>
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={() => addField('improvements')}
                          type="button"
                        >
                          <i className="fas fa-plus me-1"></i> Add Suggestion
                        </Button>
                      </label>
                      
                      {improvementAreas.map((improvement, index) => (
                        <div key={index} className="d-flex mb-2">
                          <Form.Control
                            type="text"
                            value={improvement}
                            onChange={(e) => handleFieldChange('improvements', index, e.target.value)}
                            placeholder={`Suggestion ${index + 1}`}
                          />
                          
                          <Button 
                            variant="outline-danger" 
                            className="ms-2"
                            onClick={() => removeField('improvements', index)}
                            disabled={improvementAreas.length === 1}
                            type="button"
                          >
                            <i className="fas fa-times"></i>
                          </Button>
                        </div>
                      ))}
                    </div>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Tone</Form.Label>
                          <Form.Select
                            value={tone}
                            onChange={(e) => setTone(e.target.value)}
                          >
                            <option value="encouraging">Encouraging</option>
                            <option value="constructive">Constructive</option>
                            <option value="formal">Formal</option>
                            <option value="casual">Casual</option>
                            <option value="supportive">Supportive</option>
                          </Form.Select>
                        </Form.Group>
                      </Col>
                      
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Length</Form.Label>
                          <Form.Select
                            value={length}
                            onChange={(e) => setLength(e.target.value)}
                          >
                            <option value="short">Short</option>
                            <option value="medium">Medium</option>
                            <option value="long">Long</option>
                          </Form.Select>
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <div className="d-flex justify-content-between">
                      <Button 
                        variant="secondary" 
                        onClick={resetForm}
                        type="button"
                      >
                        Reset
                      </Button>
                      
                      <Button 
                        variant="primary" 
                        type="submit"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <Spinner animation="border" size="sm" className="me-2" />
                            Generating...
                          </>
                        ) : 'Generate Feedback'}
                      </Button>
                    </div>
                  </Form>
                </Tab>
                
                <Tab eventKey="about" title="About This Tool">
                  <div className="py-3">
                    <h5>About the Personalized Feedback Generator</h5>
                    <p>
                      This tool helps you generate personalized feedback for your students based on their performance.
                      Simply enter the student's information, their strengths, areas for improvement, and specific suggestions,
                      and the AI will generate a personalized feedback message.
                    </p>
                    
                    <h6>Tips for Effective Feedback:</h6>
                    <ul>
                      <li>Be specific about strengths and areas for improvement</li>
                      <li>Provide actionable suggestions for improvement</li>
                      <li>Balance constructive criticism with positive reinforcement</li>
                      <li>Choose a tone that matches your teaching style and the student's needs</li>
                      <li>Review and edit the generated feedback before sending it to students</li>
                    </ul>
                    
                    <p>
                      Remember that while this tool can help you save time, personalized feedback is most effective
                      when it reflects your knowledge of the student and their work.
                    </p>
                  </div>
                </Tab>
              </Tabs>
            </Card.Body>
          </Card>
          
          {error && (
            <Alert variant="danger" className="mb-4" onClose={() => setError('')} dismissible>
              {error}
            </Alert>
          )}
          
          {success && (
            <Alert variant="success" className="mb-4" onClose={() => setSuccess('')} dismissible>
              {success}
            </Alert>
          )}
          
          {generatedFeedback && (
            <Card className="mb-4">
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Generated Feedback</h5>
                <div>
                  <Button 
                    variant="outline-primary" 
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(generatedFeedback);
                      setSuccess('Feedback copied to clipboard!');
                    }}
                  >
                    <i className="fas fa-copy me-1"></i> Copy
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                <div className="generated-feedback">
                  {generatedFeedback.split('\n').map((line, index) => (
                    <p key={index}>{line}</p>
                  ))}
                </div>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default PersonalizedFeedbackGenerator;
