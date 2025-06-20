import React, { useState } from 'react';
import { 
  Card, Alert, 
  Tab, Tabs, Badge, Accordion, Row, Col
} from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import QuizService from '../../services/quiz.service';
import AIGradingSettings from './AIGradingSettings';
import AIGradingCriteria from './AIGradingCriteria';
import './QuizAIGradingTab.css';
 


/**
 * Quiz AI Grading Tab Component
 * 
 * Allows instructors to configure AI grading settings for a quiz
 * and set up criteria for individual essay questions
 */
const QuizAIGradingTab = ({ quiz, onSave }) => {
  const { t } = useTranslation('courses');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeKey, setActiveKey] = useState('settings');
  
  // Filter essay and short answer questions
  const essayQuestions = quiz?.questions?.filter(
    q => q.questionType === 'essay' || q.questionType === 'short_answer'
  ) || [];
  
  // Save AI grading settings
  const handleSaveSettings = async (settings) => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');
      
      // Create a custom method in QuizService for updating AI grading settings
      const updatedQuiz = await QuizService.updateQuiz(quiz._id, { aiGradingSettings: settings });
      
      setSuccess('AI grading settings saved successfully');
      setSaving(false);
      
      if (onSave) {
        onSave({
          ...quiz,
          aiGradingSettings: updatedQuiz.aiGradingSettings
        });
      }
    } catch (err) {
      console.error('Error saving AI grading settings:', err);
      setError(err.message || 'Failed to save AI grading settings');
      setSaving(false);
    }
  };
  
  // Save AI grading criteria for a question
  const handleSaveCriteria = async (questionId, criteria) => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');
      
      // Find the question in the quiz
      const questionIndex = quiz.questions.findIndex(q => q._id === questionId);
      
      if (questionIndex === -1) {
        setError('Question not found');
        setSaving(false);
        return;
      }
      
      // Create a copy of the questions array
      const updatedQuestions = [...quiz.questions];
      
      // Update the AI grading criteria for the question
      updatedQuestions[questionIndex] = {
        ...updatedQuestions[questionIndex],
        aiGradingCriteria: criteria
      };
      
      // Update the quiz using QuizService
      const updatedQuiz = await QuizService.updateQuiz(quiz._id, {
        questions: updatedQuestions
      });
      
      setSuccess('AI grading criteria saved successfully');
      setSaving(false);
      
      if (onSave) {
        onSave({
          ...quiz,
          questions: updatedQuiz.questions
        });
      }
    } catch (err) {
      console.error('Error saving AI grading criteria:', err);
      setError(err.message || 'Failed to save AI grading criteria');
      setSaving(false);
    }
  };
  
  // Check if there are any essay questions
  if (essayQuestions.length === 0) {
    return (
      <Alert variant="info">
        <div className="d-flex">
          <div className="me-3">
            <i className="fas fa-info-circle fa-2x"></i>
          </div>
          <div>
            <h5>No Essay Questions Available</h5>
            <p className="mb-0">
              AI grading is only available for essay and short answer questions. 
              Add at least one essay or short answer question to enable AI grading.
            </p>
          </div>
        </div>
      </Alert>
    );
  }
  
  return (
    <div className="quiz-ai-grading-tab">
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      
      <Tabs
        activeKey={activeKey}
        onSelect={(k) => setActiveKey(k)}
        className="mb-4"
      >
        <Tab eventKey="settings" title="AI Grading Settings">
          <div className="tab-content-container">
            <AIGradingSettings
              quizId={quiz._id}
              onSave={handleSaveSettings}
            />
          </div>
        </Tab>
        
        <Tab eventKey="questions" title="Question Criteria">
          <div className="tab-content-container">
            <Card>
              <Card.Header>
                <h4 className="mb-0">Question-Specific Grading Criteria</h4>
              </Card.Header>
              
              <Card.Body>
                <Alert variant="info" className="mb-4">
                  <div className="d-flex">
                    <div className="me-3">
                      <i className="fas fa-lightbulb fa-2x"></i>
                    </div>
                    <div>
                      <h5>Setting Up AI Grading</h5>
                      <p className="mb-0">
                        Configure grading criteria for each essay or short answer question. 
                        The more detailed your criteria, the more accurate the AI grading will be.
                      </p>
                    </div>
                  </div>
                </Alert>
                
                <Accordion defaultActiveKey="0">
                  {essayQuestions.map((question, index) => (
                    <Accordion.Item key={question._id} eventKey={index.toString()}>
                      <Accordion.Header>
                        <div className="d-flex justify-content-between align-items-center w-100 pe-4">
                          <div className="question-title">
                            <span className="question-number me-2">Q{index + 1}:</span>
                            {question.questionText}
                          </div>
                          
                          {question.aiGradingCriteria?.rubric?.length > 0 ? (
                            <Badge bg="success" className="criteria-badge">
                              <i className="fas fa-check-circle me-1"></i> Criteria Set
                            </Badge>
                          ) : (
                            <Badge bg="warning" className="criteria-badge">
                              <i className="fas fa-exclamation-circle me-1"></i> No Criteria
                            </Badge>
                          )}
                        </div>
                      </Accordion.Header>
                      
                      <Accordion.Body>
                        <AIGradingCriteria
                          question={question}
                          onSave={(criteria) => handleSaveCriteria(question._id, criteria)}
                          maxPoints={question.points}
                        />
                      </Accordion.Body>
                    </Accordion.Item>
                  ))}
                </Accordion>
              </Card.Body>
            </Card>
          </div>
        </Tab>
        
        <Tab eventKey="help" title="AI Grading Guide">
          <div className="tab-content-container">
            <Card>
              <Card.Header>
                <h4 className="mb-0">AI Grading Guide</h4>
              </Card.Header>
              
              <Card.Body>
                <div className="guide-section">
                  <h5>How AI Essay Grading Works</h5>
                  <p>
                    Our AI grading system uses advanced natural language processing to evaluate student essays and short answers based on your specified criteria. 
                    The system analyzes the content, structure, and quality of responses to provide fair and consistent grading.
                  </p>
                </div>
                
                <div className="guide-section">
                  <h5>Best Practices for AI Grading</h5>
                  <Row>
                    <Col md={6}>
                      <div className="best-practice-card">
                        <div className="best-practice-icon">
                          <i className="fas fa-list-ul"></i>
                        </div>
                        <div className="best-practice-content">
                          <h6>Create Clear Rubrics</h6>
                          <p>
                            Define specific, measurable criteria for each aspect of the response you want to evaluate.
                          </p>
                        </div>
                      </div>
                    </Col>
                    
                    <Col md={6}>
                      <div className="best-practice-card">
                        <div className="best-practice-icon">
                          <i className="fas fa-key"></i>
                        </div>
                        <div className="best-practice-content">
                          <h6>Include Key Points</h6>
                          <p>
                            List important concepts, arguments, or facts that should be included in a good answer.
                          </p>
                        </div>
                      </div>
                    </Col>
                    
                    <Col md={6}>
                      <div className="best-practice-card">
                        <div className="best-practice-icon">
                          <i className="fas fa-balance-scale"></i>
                        </div>
                        <div className="best-practice-content">
                          <h6>Balance Weights</h6>
                          <p>
                            Distribute weights appropriately across different criteria based on their importance.
                          </p>
                        </div>
                      </div>
                    </Col>
                    
                    <Col md={6}>
                      <div className="best-practice-card">
                        <div className="best-practice-icon">
                          <i className="fas fa-file-alt"></i>
                        </div>
                        <div className="best-practice-content">
                          <h6>Provide Sample Answers</h6>
                          <p>
                            Include examples of good, average, and poor responses to calibrate the AI grading.
                          </p>
                        </div>
                      </div>
                    </Col>
                  </Row>
                </div>
                
                <div className="guide-section">
                  <h5>Reviewing AI Grades</h5>
                  <p>
                    While our AI grading system is highly accurate, we recommend reviewing AI-graded responses, especially:
                  </p>
                  <ul className="review-list">
                    <li>
                      <i className="fas fa-exclamation-triangle text-warning me-2"></i>
                      Responses where the AI has indicated low confidence
                    </li>
                    <li>
                      <i className="fas fa-exclamation-triangle text-warning me-2"></i>
                      Responses that received very high or very low scores
                    </li>
                    <li>
                      <i className="fas fa-exclamation-triangle text-warning me-2"></i>
                      Responses that have been appealed by students
                    </li>
                  </ul>
                </div>
                
                <div className="guide-section">
                  <h5>Student Appeals</h5>
                  <p>
                    If you enable student appeals, students can request a review of their AI-graded responses. 
                    You'll receive notifications for pending appeals and can review them in the quiz attempts section.
                  </p>
                </div>
              </Card.Body>
            </Card>
          </div>
        </Tab>
      </Tabs>
    </div>
  );
};

export default QuizAIGradingTab;

