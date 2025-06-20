import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUserFriends, 
  faStar, 
  faCheck, 
  faTimes,
  faInfoCircle,
  faExclamationTriangle,
  faFileAlt,
  faUser
} from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';
import './StudentPeerReviewForm.css';

/**
 * StudentPeerReviewForm component
 * 
 * Allows students to submit peer reviews for other students' work
 * 
 * @component
 * @returns {JSX.Element} The rendered StudentPeerReviewForm component
 */
const StudentPeerReviewForm = () => {
  const { t } = useTranslation('courses');
  const [assignment, setAssignment] = useState(null);
  const [peerWork, setPeerWork] = useState(null);
  const [formData, setFormData] = useState({
    clarity: 0,
    accuracy: 0,
    completeness: 0,
    creativity: 0,
    overall: 0,
    strengths: '',
    weaknesses: '',
    suggestions: '',
    additionalComments: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Mock data for demonstration
  useEffect(() => {
    // In a real app, this would be an API call based on route params
    const mockAssignment = {
      id: 1,
      title: 'User Interface Design Project',
      course: 'UI/UX Design Fundamentals',
      courseId: 4,
      dueDate: '2025-06-25',
      description: 'Create a user interface design for a mobile application focused on health and wellness.',
      rubric: [
        { name: 'clarity', label: 'Clarity & Organization', description: 'How clear and well-organized is the work?' },
        { name: 'accuracy', label: 'Technical Accuracy', description: 'How technically accurate and sound is the work?' },
        { name: 'completeness', label: 'Completeness', description: 'How complete is the work in addressing all requirements?' },
        { name: 'creativity', label: 'Creativity & Innovation', description: 'How creative and innovative is the approach?' },
        { name: 'overall', label: 'Overall Quality', description: 'What is the overall quality of the work?' }
      ],
      peerReviewInstructions: 'Please provide constructive feedback on your peer\'s work. Focus on both strengths and areas for improvement. Be specific in your comments and provide examples where possible.'
    };
    
    const mockPeerWork = {
      id: 101,
      studentName: 'Alex Johnson',
      studentId: 'S12345',
      submissionDate: '2025-06-20',
      title: 'Health Tracker App UI Design',
      description: 'A mobile application design for tracking daily health metrics and providing personalized recommendations.',
      attachments: [
        { name: 'UI_Design_Mockups.pdf', url: '#', size: '2.4 MB' },
        { name: 'User_Flow_Diagram.png', url: '#', size: '1.1 MB' }
      ],
      previewUrl: 'https://via.placeholder.com/800x600?text=UI+Design+Preview'
    };
    
    setAssignment(mockAssignment);
    setPeerWork(mockPeerWork);
  }, []);

  const handleRatingChange = (criterion, value) => {
    setFormData({
      ...formData,
      [criterion]: value
    });
    
    // Clear error for this field if it exists
    if (errors[criterion]) {
      setErrors({
        ...errors,
        [criterion]: ''
      });
    }
  };

  const handleTextChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Clear error for this field if it exists
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;
    
    // Validate ratings
    assignment?.rubric.forEach(item => {
      if (formData[item.name] === 0) {
        newErrors[item.name] = t('student.peerReview.ratingRequired', 'Rating is required');
        isValid = false;
      }
    });
    
    // Validate text fields
    if (!formData.strengths.trim()) {
      newErrors.strengths = t('student.peerReview.strengthsRequired', 'Please identify at least one strength');
      isValid = false;
    }
    
    if (!formData.weaknesses.trim()) {
      newErrors.weaknesses = t('student.peerReview.weaknessesRequired', 'Please identify at least one area for improvement');
      isValid = false;
    }
    
    if (!formData.suggestions.trim()) {
      newErrors.suggestions = t('student.peerReview.suggestionsRequired', 'Please provide at least one suggestion');
      isValid = false;
    }
    
    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      setIsSubmitting(true);
      setSubmitError('');
      
      // In a real app, this would be an API call
      setTimeout(() => {
        console.log('Submitting peer review:', formData);
        setIsSubmitting(false);
        setSubmitSuccess(true);
        
        // Reset form after successful submission
        // In a real app, you might redirect to a confirmation page
        setTimeout(() => {
          setSubmitSuccess(false);
        }, 5000);
      }, 1500);
    }
  };

  // Render star rating component
  const StarRating = ({ name, value, onChange, error }) => {
    return (
      <div className={`star-rating ${error ? 'has-error' : ''}`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <FontAwesomeIcon
            key={star}
            icon={faStar}
            className={star <= value ? 'star active' : 'star'}
            onClick={() => onChange(name, star)}
          />
        ))}
        {error && <div className="rating-error">{error}</div>}
      </div>
    );
  };

  if (!assignment || !peerWork) {
    return (
      <Container fluid className="student-peer-review-form">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">{t('student.peerReview.loading', 'Loading peer review assignment...')}</p>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="student-peer-review-form">
      <Row className="mb-4">
        <Col>
          <h2>{t('student.peerReview.title', 'Peer Review')}</h2>
          <p className="text-muted">
            {t('student.peerReview.subtitle', 'Provide feedback on your peer\'s work for {{assignment}}', { assignment: assignment.title })}
          </p>
        </Col>
      </Row>

      {submitSuccess && (
        <Alert variant="success" className="mb-4">
          <FontAwesomeIcon icon={faCheck} className="me-2" />
          {t('student.peerReview.submitSuccess', 'Your peer review has been submitted successfully!')}
        </Alert>
      )}

      {submitError && (
        <Alert variant="danger" className="mb-4">
          <FontAwesomeIcon icon={faTimes} className="me-2" />
          {submitError}
        </Alert>
      )}

      <Row className="mb-4">
        <Col lg={4} className="mb-4 mb-lg-0">
          <Card className="shadow h-100">
            <Card.Header>
              <h5 className="mb-0">
                <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
                {t('student.peerReview.assignmentDetails', 'Assignment Details')}
              </h5>
            </Card.Header>
            <Card.Body>
              <h6 className="assignment-title">{assignment.title}</h6>
              <p className="assignment-course">{assignment.course}</p>
              <p className="assignment-description">{assignment.description}</p>
              
              <div className="review-instructions">
                <h6>{t('student.peerReview.instructions', 'Review Instructions')}</h6>
                <p>{assignment.peerReviewInstructions}</p>
              </div>
              
              <Alert variant="warning" className="mt-3">
                <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
                {t('student.peerReview.anonymousWarning', 'Your review will be anonymous to the student, but instructors will be able to see who submitted it.')}
              </Alert>
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={8}>
          <Card className="shadow mb-4">
            <Card.Header>
              <h5 className="mb-0">
                <FontAwesomeIcon icon={faFileAlt} className="me-2" />
                {t('student.peerReview.submissionDetails', 'Submission Details')}
              </h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={8}>
                  <div className="submission-meta">
                    <div className="submission-meta-item">
                      <FontAwesomeIcon icon={faUser} className="meta-icon" />
                      <span>
                        <strong>{t('student.peerReview.student', 'Student')}:</strong> {peerWork.studentName}
                      </span>
                    </div>
                    <div className="submission-meta-item">
                      <FontAwesomeIcon icon={faFileAlt} className="meta-icon" />
                      <span>
                        <strong>{t('student.peerReview.submissionTitle', 'Title')}:</strong> {peerWork.title}
                      </span>
                    </div>
                  </div>
                  
                  <div className="submission-description mt-3">
                    <h6>{t('student.peerReview.description', 'Description')}</h6>
                    <p>{peerWork.description}</p>
                  </div>
                  
                  {peerWork.attachments.length > 0 && (
                    <div className="submission-attachments mt-3">
                      <h6>{t('student.peerReview.attachments', 'Attachments')}</h6>
                      <div className="attachment-list">
                        {peerWork.attachments.map((attachment, index) => (
                          <a key={index} href={attachment.url} className="attachment-link">
                            {attachment.name} <span className="attachment-size">({attachment.size})</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </Col>
                <Col md={4}>
                  <div className="submission-preview">
                    <img src={peerWork.previewUrl} alt="Submission Preview" className="img-fluid" />
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          <Card className="shadow">
            <Card.Header>
              <h5 className="mb-0">
                <FontAwesomeIcon icon={faUserFriends} className="me-2" />
                {t('student.peerReview.reviewForm', 'Review Form')}
              </h5>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <div className="rubric-section mb-4">
                  <h6>{t('student.peerReview.ratings', 'Ratings')}</h6>
                  <p className="text-muted">{t('student.peerReview.ratingsDescription', 'Rate each aspect on a scale of 1-5 stars')}</p>
                  
                  {assignment.rubric.map((item) => (
                    <div key={item.name} className="rubric-item">
                      <div className="rubric-item-header">
                        <label>{item.label}</label>
                        <StarRating 
                          name={item.name}
                          value={formData[item.name]}
                          onChange={handleRatingChange}
                          error={errors[item.name]}
                        />
                      </div>
                      <p className="rubric-description">{item.description}</p>
                    </div>
                  ))}
                </div>

                <div className="feedback-section mb-4">
                  <h6>{t('student.peerReview.writtenFeedback', 'Written Feedback')}</h6>
                  <p className="text-muted">{t('student.peerReview.feedbackDescription', 'Provide detailed feedback to help your peer improve')}</p>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>{t('student.peerReview.strengths', 'Strengths')}</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="strengths"
                      value={formData.strengths}
                      onChange={handleTextChange}
                      placeholder={t('student.peerReview.strengthsPlaceholder', 'What aspects of the work were done well?')}
                      isInvalid={!!errors.strengths}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.strengths}
                    </Form.Control.Feedback>
                  </Form.Group>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>{t('student.peerReview.weaknesses', 'Areas for Improvement')}</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="weaknesses"
                      value={formData.weaknesses}
                      onChange={handleTextChange}
                      placeholder={t('student.peerReview.weaknessesPlaceholder', 'What aspects of the work could be improved?')}
                      isInvalid={!!errors.weaknesses}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.weaknesses}
                    </Form.Control.Feedback>
                  </Form.Group>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>{t('student.peerReview.suggestions', 'Suggestions')}</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="suggestions"
                      value={formData.suggestions}
                      onChange={handleTextChange}
                      placeholder={t('student.peerReview.suggestionsPlaceholder', 'What specific suggestions do you have for improvement?')}
                      isInvalid={!!errors.suggestions}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.suggestions}
                    </Form.Control.Feedback>
                  </Form.Group>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>{t('student.peerReview.additionalComments', 'Additional Comments')} ({t('student.peerReview.optional', 'optional')})</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="additionalComments"
                      value={formData.additionalComments}
                      onChange={handleTextChange}
                      placeholder={t('student.peerReview.commentsPlaceholder', 'Any other feedback you would like to provide?')}
                    />
                  </Form.Group>
                </div>
                
                <div className="d-flex justify-content-end">
                  <Button variant="secondary" className="me-2">
                    {t('student.peerReview.cancel', 'Cancel')}
                  </Button>
                  <Button 
                    variant="primary" 
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        {t('student.peerReview.submitting', 'Submitting...')}
                      </>
                    ) : (
                      <>
                        <FontAwesomeIcon icon={faCheck} className="me-2" />
                        {t('student.peerReview.submitReview', 'Submit Review')}
                      </>
                    )}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default StudentPeerReviewForm;
