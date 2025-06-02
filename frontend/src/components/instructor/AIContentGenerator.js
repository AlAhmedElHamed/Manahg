import React, { useState } from 'react';
import { 
  Container, Row, Col, Card, Form, Button, 
  Alert, Spinner, Tabs, Tab, Badge
} from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './InstructorTools.css';

const AIContentGenerator = () => {
  const { currentUser } = useAuth();
  
  // State for content generation
  const [generationType, setGenerationType] = useState('content');
  const [title, setTitle] = useState('');
  const [prompt, setPrompt] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [generatedContent, setGeneratedContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // State for improvement options
  const [improvementType, setImprovementType] = useState('clarity');
  
  // State for quiz generation
  const [questionCount, setQuestionCount] = useState(5);
  const [questionTypes, setQuestionTypes] = useState(['multiple_choice']);
  const [difficultyLevel, setDifficultyLevel] = useState('intermediate');
  
  // State for course outline
  const [description, setDescription] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [moduleCount, setModuleCount] = useState(5);
  const [learningObjectives, setLearningObjectives] = useState('');
  
  // State for AI parameters
  const [model, setModel] = useState('gpt-4');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(1000);
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setLoading(true);
    setError('');
    setSuccess('');
    setGeneratedContent('');
    
    try {
      let response;
      
      // Prepare parameters
      const parameters = {
        model,
        temperature: parseFloat(temperature),
        maxTokens: parseInt(maxTokens)
      };
      
      // Prepare metadata
      const metadata = {
        targetAudience,
        difficultyLevel
      };
      
      switch (generationType) {
        case 'content':
          response = await axios.post('/api/ai/generate', {
            title,
            type: 'custom',
            prompt,
            originalContent: originalContent || undefined,
            parameters,
            metadata
          });
          break;
          
        case 'improve':
          response = await axios.post('/api/ai/improve', {
            title,
            originalContent,
            improvementType,
            parameters,
            metadata
          });
          break;
          
        case 'quiz':
          // Convert learning objectives to array
          const objectivesArray = learningObjectives
            .split('\n')
            .filter(obj => obj.trim() !== '')
            .map(obj => obj.trim());
            
          response = await axios.post('/api/ai/generate-quiz', {
            title,
            content: originalContent,
            questionCount: parseInt(questionCount),
            questionTypes,
            difficultyLevel,
            parameters,
            metadata: {
              ...metadata,
              learningObjectives: objectivesArray
            }
          });
          break;
          
        case 'outline':
          // Convert learning objectives to array
          const outlineObjectives = learningObjectives
            .split('\n')
            .filter(obj => obj.trim() !== '')
            .map(obj => obj.trim());
            
          response = await axios.post('/api/ai/generate-outline', {
            title,
            description,
            targetAudience,
            learningObjectives: outlineObjectives,
            moduleCount: parseInt(moduleCount),
            difficultyLevel,
            parameters,
            metadata
          });
          break;
          
        default:
          throw new Error('Invalid generation type');
      }
      
      setGeneratedContent(response.data.generatedContent);
      setSuccess('Content generated successfully!');
    } catch (err) {
      console.error('Error generating content:', err);
      setError(err.response?.data?.message || 'Failed to generate content. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  // Handle question type selection
  const handleQuestionTypeChange = (type) => {
    if (questionTypes.includes(type)) {
      setQuestionTypes(questionTypes.filter(t => t !== type));
    } else {
      setQuestionTypes([...questionTypes, type]);
    }
  };
  
  return (
    <Container className="py-4">
      <h1 className="mb-4">AI Content Assistant</h1>
      
      <Row>
        <Col lg={12}>
          <Card className="mb-4">
            <Card.Body>
              <Tabs 
                activeKey={generationType} 
                onSelect={(k) => setGenerationType(k)}
                className="mb-4"
              >
                <Tab eventKey="content" title="Generate Content">
                  <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                      <Form.Label>Title</Form.Label>
                      <Form.Control
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter a title for your content"
                        required
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Prompt</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={4}
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Describe what content you want to generate"
                        required
                      />
                      <Form.Text className="text-muted">
                        Be specific about what you want. For example: "Create a lesson introduction about photosynthesis for high school students."
                      </Form.Text>
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Original Content (Optional)</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={4}
                        value={originalContent}
                        onChange={(e) => setOriginalContent(e.target.value)}
                        placeholder="Enter any existing content to use as reference"
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Target Audience (Optional)</Form.Label>
                      <Form.Control
                        type="text"
                        value={targetAudience}
                        onChange={(e) => setTargetAudience(e.target.value)}
                        placeholder="e.g., 'Beginner programmers', 'High school students'"
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-4">
                      <Form.Check
                        type="checkbox"
                        label="Show Advanced Options"
                        checked={showAdvanced}
                        onChange={() => setShowAdvanced(!showAdvanced)}
                      />
                    </Form.Group>
                    
                    {showAdvanced && (
                      <div className="advanced-options mb-4">
                        <h5>Advanced Options</h5>
                        
                        <Row>
                          <Col md={4}>
                            <Form.Group className="mb-3">
                              <Form.Label>AI Model</Form.Label>
                              <Form.Select
                                value={model}
                                onChange={(e) => setModel(e.target.value)}
                              >
                                <option value="gpt-4">GPT-4 (Best Quality)</option>
                                <option value="gpt-3.5-turbo">GPT-3.5 Turbo (Faster)</option>
                              </Form.Select>
                            </Form.Group>
                          </Col>
                          
                          <Col md={4}>
                            <Form.Group className="mb-3">
                              <Form.Label>Temperature ({temperature})</Form.Label>
                              <Form.Range
                                min={0}
                                max={1}
                                step={0.1}
                                value={temperature}
                                onChange={(e) => setTemperature(e.target.value)}
                              />
                              <Form.Text className="text-muted">
                                Lower values = more focused, higher values = more creative
                              </Form.Text>
                            </Form.Group>
                          </Col>
                          
                          <Col md={4}>
                            <Form.Group className="mb-3">
                              <Form.Label>Max Tokens</Form.Label>
                              <Form.Control
                                type="number"
                                min={100}
                                max={4000}
                                value={maxTokens}
                                onChange={(e) => setMaxTokens(e.target.value)}
                              />
                            </Form.Group>
                          </Col>
                        </Row>
                      </div>
                    )}
                    
                    <div className="d-grid">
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
                        ) : 'Generate Content'}
                      </Button>
                    </div>
                  </Form>
                </Tab>
                
                <Tab eventKey="improve" title="Improve Content">
                  <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                      <Form.Label>Title</Form.Label>
                      <Form.Control
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter a title for your improvement"
                        required
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Original Content</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={6}
                        value={originalContent}
                        onChange={(e) => setOriginalContent(e.target.value)}
                        placeholder="Enter the content you want to improve"
                        required
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Improvement Type</Form.Label>
                      <Form.Select
                        value={improvementType}
                        onChange={(e) => setImprovementType(e.target.value)}
                      >
                        <option value="clarity">Improve Clarity</option>
                        <option value="grammar">Fix Grammar & Style</option>
                        <option value="engagement">Make More Engaging</option>
                        <option value="simplify">Simplify Content</option>
                        <option value="expand">Expand Content</option>
                      </Form.Select>
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Target Audience (Optional)</Form.Label>
                      <Form.Control
                        type="text"
                        value={targetAudience}
                        onChange={(e) => setTargetAudience(e.target.value)}
                        placeholder="e.g., 'Beginner programmers', 'High school students'"
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-4">
                      <Form.Check
                        type="checkbox"
                        label="Show Advanced Options"
                        checked={showAdvanced}
                        onChange={() => setShowAdvanced(!showAdvanced)}
                      />
                    </Form.Group>
                    
                    {showAdvanced && (
                      <div className="advanced-options mb-4">
                        <h5>Advanced Options</h5>
                        
                        <Row>
                          <Col md={4}>
                            <Form.Group className="mb-3">
                              <Form.Label>AI Model</Form.Label>
                              <Form.Select
                                value={model}
                                onChange={(e) => setModel(e.target.value)}
                              >
                                <option value="gpt-4">GPT-4 (Best Quality)</option>
                                <option value="gpt-3.5-turbo">GPT-3.5 Turbo (Faster)</option>
                              </Form.Select>
                            </Form.Group>
                          </Col>
                          
                          <Col md={4}>
                            <Form.Group className="mb-3">
                              <Form.Label>Temperature ({temperature})</Form.Label>
                              <Form.Range
                                min={0}
                                max={1}
                                step={0.1}
                                value={temperature}
                                onChange={(e) => setTemperature(e.target.value)}
                              />
                            </Form.Group>
                          </Col>
                          
                          <Col md={4}>
                            <Form.Group className="mb-3">
                              <Form.Label>Max Tokens</Form.Label>
                              <Form.Control
                                type="number"
                                min={100}
                                max={4000}
                                value={maxTokens}
                                onChange={(e) => setMaxTokens(e.target.value)}
                              />
                            </Form.Group>
                          </Col>
                        </Row>
                      </div>
                    )}
                    
                    <div className="d-grid">
                      <Button 
                        variant="primary" 
                        type="submit" 
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <Spinner animation="border" size="sm" className="me-2" />
                            Improving...
                          </>
                        ) : 'Improve Content'}
                      </Button>
                    </div>
                  </Form>
                </Tab>
                
                <Tab eventKey="quiz" title="Generate Quiz">
                  <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                      <Form.Label>Quiz Title</Form.Label>
                      <Form.Control
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter a title for your quiz"
                        required
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Content for Quiz</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={6}
                        value={originalContent}
                        onChange={(e) => setOriginalContent(e.target.value)}
                        placeholder="Enter the content to generate quiz questions from"
                        required
                      />
                    </Form.Group>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Number of Questions</Form.Label>
                          <Form.Control
                            type="number"
                            min={1}
                            max={20}
                            value={questionCount}
                            onChange={(e) => setQuestionCount(e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                      
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Difficulty Level</Form.Label>
                          <Form.Select
                            value={difficultyLevel}
                            onChange={(e) => setDifficultyLevel(e.target.value)}
                          >
                            <option value="beginner">Beginner</option>
                            <option value="intermediate">Intermediate</option>
                            <option value="advanced">Advanced</option>
                            <option value="expert">Expert</option>
                          </Form.Select>
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Question Types</Form.Label>
                      <div>
                        <Form.Check
                          inline
                          type="checkbox"
                          label="Multiple Choice"
                          checked={questionTypes.includes('multiple_choice')}
                          onChange={() => handleQuestionTypeChange('multiple_choice')}
                        />
                        <Form.Check
                          inline
                          type="checkbox"
                          label="True/False"
                          checked={questionTypes.includes('true_false')}
                          onChange={() => handleQuestionTypeChange('true_false')}
                        />
                        <Form.Check
                          inline
                          type="checkbox"
                          label="Short Answer"
                          checked={questionTypes.includes('short_answer')}
                          onChange={() => handleQuestionTypeChange('short_answer')}
                        />
                      </div>
                    </Form.Group>
                    
                    <Form.Group className="mb-4">
                      <Form.Check
                        type="checkbox"
                        label="Show Advanced Options"
                        checked={showAdvanced}
                        onChange={() => setShowAdvanced(!showAdvanced)}
                      />
                    </Form.Group>
                    
                    {showAdvanced && (
                      <div className="advanced-options mb-4">
                        <h5>Advanced Options</h5>
                        
                        <Row>
                          <Col md={4}>
                            <Form.Group className="mb-3">
                              <Form.Label>AI Model</Form.Label>
                              <Form.Select
                                value={model}
                                onChange={(e) => setModel(e.target.value)}
                              >
                                <option value="gpt-4">GPT-4 (Best Quality)</option>
                                <option value="gpt-3.5-turbo">GPT-3.5 Turbo (Faster)</option>
                              </Form.Select>
                            </Form.Group>
                          </Col>
                          
                          <Col md={4}>
                            <Form.Group className="mb-3">
                              <Form.Label>Temperature ({temperature})</Form.Label>
                              <Form.Range
                                min={0}
                                max={1}
                                step={0.1}
                                value={temperature}
                                onChange={(e) => setTemperature(e.target.value)}
                              />
                            </Form.Group>
                          </Col>
                          
                          <Col md={4}>
                            <Form.Group className="mb-3">
                              <Form.Label>Max Tokens</Form.Label>
                              <Form.Control
                                type="number"
                                min={100}
                                max={4000}
                                value={maxTokens}
                                onChange={(e) => setMaxTokens(e.target.value)}
                              />
                            </Form.Group>
                          </Col>
                        </Row>
                      </div>
                    )}
                    
                    <div className="d-grid">
                      <Button 
                        variant="primary" 
                        type="submit" 
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <Spinner animation="border" size="sm" className="me-2" />
                            Generating Quiz...
                          </>
                        ) : 'Generate Quiz Questions'}
                      </Button>
                    </div>
                  </Form>
                </Tab>
                
                <Tab eventKey="outline" title="Course Outline">
                  <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                      <Form.Label>Course Title</Form.Label>
                      <Form.Control
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter a title for your course"
                        required
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Course Description</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Enter a description of your course"
                        required
                      />
                    </Form.Group>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Target Audience</Form.Label>
                          <Form.Control
                            type="text"
                            value={targetAudience}
                            onChange={(e) => setTargetAudience(e.target.value)}
                            placeholder="Who is this course for?"
                          />
                        </Form.Group>
                      </Col>
                      
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Number of Modules</Form.Label>
                          <Form.Control
                            type="number"
                            min={1}
                            max={20}
                            value={moduleCount}
                            onChange={(e) => setModuleCount(e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Learning Objectives (One per line)</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={4}
                        value={learningObjectives}
                        onChange={(e) => setLearningObjectives(e.target.value)}
                        placeholder="Enter learning objectives, one per line"
                      />
                      <Form.Text className="text-muted">
                        Example: "Understand the basics of programming"
                      </Form.Text>
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Difficulty Level</Form.Label>
                      <Form.Select
                        value={difficultyLevel}
                        onChange={(e) => setDifficultyLevel(e.target.value)}
                      >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                        <option value="expert">Expert</option>
                      </Form.Select>
                    </Form.Group>
                    
                    <Form.Group className="mb-4">
                      <Form.Check
                        type="checkbox"
                        label="Show Advanced Options"
                        checked={showAdvanced}
                        onChange={() => setShowAdvanced(!showAdvanced)}
                      />
                    </Form.Group>
                    
                    {showAdvanced && (
                      <div className="advanced-options mb-4">
                        <h5>Advanced Options</h5>
                        
                        <Row>
                          <Col md={4}>
                            <Form.Group className="mb-3">
                              <Form.Label>AI Model</Form.Label>
                              <Form.Select
                                value={model}
                                onChange={(e) => setModel(e.target.value)}
                              >
                                <option value="gpt-4">GPT-4 (Best Quality)</option>
                                <option value="gpt-3.5-turbo">GPT-3.5 Turbo (Faster)</option>
                              </Form.Select>
                            </Form.Group>
                          </Col>
                          
                          <Col md={4}>
                            <Form.Group className="mb-3">
                              <Form.Label>Temperature ({temperature})</Form.Label>
                              <Form.Range
                                min={0}
                                max={1}
                                step={0.1}
                                value={temperature}
                                onChange={(e) => setTemperature(e.target.value)}
                              />
                            </Form.Group>
                          </Col>
                          
                          <Col md={4}>
                            <Form.Group className="mb-3">
                              <Form.Label>Max Tokens</Form.Label>
                              <Form.Control
                                type="number"
                                min={100}
                                max={4000}
                                value={maxTokens}
                                onChange={(e) => setMaxTokens(e.target.value)}
                              />
                            </Form.Group>
                          </Col>
                        </Row>
                      </div>
                    )}
                    
                    <div className="d-grid">
                      <Button 
                        variant="primary" 
                        type="submit" 
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <Spinner animation="border" size="sm" className="me-2" />
                            Generating Outline...
                          </>
                        ) : 'Generate Course Outline'}
                      </Button>
                    </div>
                  </Form>
                </Tab>
              </Tabs>
            </Card.Body>
          </Card>
          
          {error && (
            <Alert variant="danger" className="mb-4">
              <Alert.Heading>Error</Alert.Heading>
              <p>{error}</p>
            </Alert>
          )}
          
          {success && (
            <Alert variant="success" className="mb-4">
              <Alert.Heading>Success</Alert.Heading>
              <p>{success}</p>
            </Alert>
          )}
          
          {generatedContent && (
            <Card className="mb-4">
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Generated Content</h5>
                <div>
                  <Button 
                    variant="outline-primary" 
                    size="sm" 
                    className="me-2"
                    onClick={() => {
                      navigator.clipboard.writeText(generatedContent);
                      setSuccess('Content copied to clipboard!');
                      setTimeout(() => setSuccess(''), 3000);
                    }}
                  >
                    <i className="fas fa-copy me-1"></i> Copy
                  </Button>
                  <Button 
                    variant="outline-success" 
                    size="sm"
                  >
                    <i className="fas fa-save me-1"></i> Save
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                <div className="generated-content">
                  {generatedContent.split('\n').map((line, index) => (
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

export default AIContentGenerator;
