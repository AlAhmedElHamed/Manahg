import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaCertificate, FaUsers, FaCog, FaCheck, 
  FaDownload, FaEnvelope, FaArchive, FaCalendarAlt 
} from 'react-icons/fa';
import { generateMockStudents, generateMockCourses } from '../../../utils/mockDataIntegration';
import './certificates.css';

const BulkCertificateGeneration = () => {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(1);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [generationOptions, setGenerationOptions] = useState({
    deliveryMethod: 'email',
    includeQrCode: true,
    archiveCertificates: true,
    sendNotifications: true,
    expiryDate: ''
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [generationResults, setGenerationResults] = useState(null);

  useEffect(() => {
    // Load mock data
    const mockTemplates = generateMockTemplates();
    const mockStudents = generateMockStudents(50);
    const mockCourses = generateMockCourses(10);
    
    setTemplates(mockTemplates);
    setStudents(mockStudents);
    setCourses(mockCourses);
    
    if (mockTemplates.length > 0) {
      setSelectedTemplate(mockTemplates[0]);
    }
    
    if (mockCourses.length > 0) {
      setSelectedCourse(mockCourses[0]);
    }
  }, []);

  const generateMockTemplates = () => {
    return [
      {
        id: 'template-1',
        name: 'Classic Certificate',
        description: 'A traditional certificate design with elegant borders',
        thumbnail: 'classic-thumbnail.jpg',
        orientation: 'landscape'
      },
      {
        id: 'template-2',
        name: 'Modern Certificate',
        description: 'A clean, modern design with minimalist styling',
        thumbnail: 'modern-thumbnail.jpg',
        orientation: 'landscape'
      },
      {
        id: 'template-3',
        name: 'Corporate Certificate',
        description: 'Professional design for business courses',
        thumbnail: 'corporate-thumbnail.jpg',
        orientation: 'landscape'
      }
    ];
  };

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template);
  };

  const handleSelectCourse = (course) => {
    setSelectedCourse(course);
    // Reset selected students when changing course
    setSelectedStudents([]);
  };

  const handleSelectAllStudents = (e) => {
    if (e.target.checked) {
      const eligibleStudents = students.filter(student => 
        student.enrolledCourses && student.enrolledCourses.includes(selectedCourse.id)
      );
      setSelectedStudents(eligibleStudents.map(student => student.id));
    } else {
      setSelectedStudents([]);
    }
  };

  const handleSelectStudent = (studentId) => {
    setSelectedStudents(prev => {
      if (prev.includes(studentId)) {
        return prev.filter(id => id !== studentId);
      } else {
        return [...prev, studentId];
      }
    });
  };

  const handleOptionChange = (option, value) => {
    setGenerationOptions(prev => ({
      ...prev,
      [option]: value
    }));
  };

  const handleNextStep = () => {
    if (currentStep === 3) {
      generateCertificates();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePreviousStep = () => {
    setCurrentStep(prev => prev - 1);
  };

  const generateCertificates = () => {
    setIsGenerating(true);
    
    // Simulate certificate generation process
    setTimeout(() => {
      const results = {
        totalGenerated: selectedStudents.length,
        successCount: selectedStudents.length - Math.floor(Math.random() * 3),
        failedCount: Math.floor(Math.random() * 3),
        template: selectedTemplate.name,
        course: selectedCourse.title,
        generatedAt: new Date(),
        downloadUrl: '#',
        certificateIds: selectedStudents.map((id, index) => ({
          studentId: id,
          certificateId: `CERT-${Date.now()}-${index}`,
          studentName: students.find(s => s.id === id)?.name || 'Unknown Student'
        }))
      };
      
      setGenerationResults(results);
      setIsGenerating(false);
      setIsComplete(true);
      setCurrentStep(4);
    }, 3000);
  };

  const resetGeneration = () => {
    setCurrentStep(1);
    setSelectedTemplate(templates[0]);
    setSelectedCourse(courses[0]);
    setSelectedStudents([]);
    setGenerationOptions({
      deliveryMethod: 'email',
      includeQrCode: true,
      archiveCertificates: true,
      sendNotifications: true,
      expiryDate: ''
    });
    setIsComplete(false);
    setGenerationResults(null);
  };

  const getEligibleStudents = () => {
    if (!selectedCourse) return [];
    
    return students.filter(student => 
      student.enrolledCourses && student.enrolledCourses.includes(selectedCourse.id)
    );
  };

  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="bulk-generation-container">
      <div className="page-header">
        <h1 className="page-title">{t('Bulk Certificate Generation')}</h1>
        <p className="page-description">
          {t('Generate certificates for multiple students at once.')}
        </p>
      </div>

      <div className="generation-steps">
        <button 
          className={`step-button ${currentStep >= 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}`}
          onClick={() => !isComplete && setCurrentStep(1)}
          disabled={isComplete}
        >
          <span className="step-number">1</span>
          {t('Select Template')}
        </button>
        <button 
          className={`step-button ${currentStep >= 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}`}
          onClick={() => !isComplete && currentStep > 1 && setCurrentStep(2)}
          disabled={currentStep < 2 || isComplete}
        >
          <span className="step-number">2</span>
          {t('Select Recipients')}
        </button>
        <button 
          className={`step-button ${currentStep >= 3 ? 'active' : ''} ${currentStep > 3 ? 'completed' : ''}`}
          onClick={() => !isComplete && currentStep > 2 && setCurrentStep(3)}
          disabled={currentStep < 3 || isComplete}
        >
          <span className="step-number">3</span>
          {t('Configure Options')}
        </button>
        <button 
          className={`step-button ${currentStep >= 4 ? 'active' : ''}`}
          disabled={true}
        >
          <span className="step-number">4</span>
          {t('Results')}
        </button>
      </div>

      {/* Step 1: Select Template */}
      {currentStep === 1 && (
        <div className="step-content">
          <h2 className="section-title">{t('Select Certificate Template')}</h2>
          <p>{t('Choose a template design for your certificates.')}</p>
          
          <div className="template-selection-grid">
            {templates.map(template => (
              <div 
                key={template.id} 
                className={`template-selection-card ${selectedTemplate && selectedTemplate.id === template.id ? 'selected' : ''}`}
                onClick={() => handleSelectTemplate(template)}
              >
                <div className="template-thumbnail">
                  <FaCertificate className="thumbnail-placeholder" />
                </div>
                <div className="template-info">
                  <h3 className="template-name">{template.name}</h3>
                  <p className="template-description">{template.description}</p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="step-navigation">
            <div></div>
            <button 
              className="btn btn-primary" 
              onClick={handleNextStep}
              disabled={!selectedTemplate}
            >
              {t('Next: Select Recipients')}
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Select Recipients */}
      {currentStep === 2 && (
        <div className="step-content">
          <h2 className="section-title">{t('Select Certificate Recipients')}</h2>
          <p>{t('Choose the course and students to generate certificates for.')}</p>
          
          <div className="form-group">
            <label className="form-label">{t('Select Course')}:</label>
            <select 
              className="form-control"
              value={selectedCourse ? selectedCourse.id : ''}
              onChange={(e) => {
                const course = courses.find(c => c.id === e.target.value);
                handleSelectCourse(course);
              }}
            >
              {courses.map(course => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
          </div>
          
          <div className="recipients-table-container">
            <table className="recipients-table">
              <thead>
                <tr>
                  <th>
                    <input 
                      type="checkbox" 
                      checked={selectedStudents.length === getEligibleStudents().length && getEligibleStudents().length > 0}
                      onChange={handleSelectAllStudents}
                    />
                  </th>
                  <th>{t('Student Name')}</th>
                  <th>{t('Email')}</th>
                  <th>{t('Enrollment Date')}</th>
                  <th>{t('Completion Status')}</th>
                </tr>
              </thead>
              <tbody>
                {getEligibleStudents().length > 0 ? (
                  getEligibleStudents().map(student => (
                    <tr key={student.id}>
                      <td>
                        <input 
                          type="checkbox" 
                          checked={selectedStudents.includes(student.id)}
                          onChange={() => handleSelectStudent(student.id)}
                        />
                      </td>
                      <td>{student.name}</td>
                      <td>{student.email}</td>
                      <td>{formatDate(student.enrollmentDates?.[selectedCourse.id])}</td>
                      <td>
                        <span className={`status-badge ${student.completionStatus?.[selectedCourse.id] === 'completed' ? 'valid' : 'invalid'}`}>
                          {student.completionStatus?.[selectedCourse.id] || 'In Progress'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="no-results">
                      <p>{t('No students enrolled in this course')}</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          <div className="step-navigation">
            <button 
              className="btn btn-outline" 
              onClick={handlePreviousStep}
            >
              {t('Previous: Select Template')}
            </button>
            <button 
              className="btn btn-primary" 
              onClick={handleNextStep}
              disabled={selectedStudents.length === 0}
            >
              {t('Next: Configure Options')}
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Configure Options */}
      {currentStep === 3 && (
        <div className="step-content">
          <h2 className="section-title">{t('Configure Certificate Options')}</h2>
          <p>{t('Set delivery and configuration options for the certificates.')}</p>
          
          <div className="generation-options">
            <div className="option-card">
              <h3 className="option-title">
                <FaEnvelope className="option-icon" /> {t('Delivery Options')}
              </h3>
              <div className="option-group">
                <div className="radio-group">
                  <label className="radio-label">
                    <input 
                      type="radio" 
                      name="deliveryMethod" 
                      value="email" 
                      checked={generationOptions.deliveryMethod === 'email'}
                      onChange={() => handleOptionChange('deliveryMethod', 'email')}
                    />
                    {t('Send certificates via email')}
                  </label>
                  <label className="radio-label">
                    <input 
                      type="radio" 
                      name="deliveryMethod" 
                      value="download" 
                      checked={generationOptions.deliveryMethod === 'download'}
                      onChange={() => handleOptionChange('deliveryMethod', 'download')}
                    />
                    {t('Generate for download only')}
                  </label>
                  <label className="radio-label">
                    <input 
                      type="radio" 
                      name="deliveryMethod" 
                      value="both" 
                      checked={generationOptions.deliveryMethod === 'both'}
                      onChange={() => handleOptionChange('deliveryMethod', 'both')}
                    />
                    {t('Both email and download')}
                  </label>
                </div>
              </div>
              
              <div className="option-group">
                <label className="checkbox-label">
                  <input 
                    type="checkbox" 
                    checked={generationOptions.sendNotifications}
                    onChange={(e) => handleOptionChange('sendNotifications', e.target.checked)}
                  />
                  {t('Send notification to instructors')}
                </label>
              </div>
            </div>
            
            <div className="option-card">
              <h3 className="option-title">
                <FaCog className="option-icon" /> {t('Certificate Options')}
              </h3>
              <div className="option-group">
                <label className="checkbox-label">
                  <input 
                    type="checkbox" 
                    checked={generationOptions.includeQrCode}
                    onChange={(e) => handleOptionChange('includeQrCode', e.target.checked)}
                  />
                  {t('Include QR code for verification')}
                </label>
              </div>
              
              <div className="option-group">
                <label className="form-label">{t('Certificate Expiry Date')} ({t('Optional')}):</label>
                <input 
                  type="date" 
                  className="form-control"
                  value={generationOptions.expiryDate}
                  onChange={(e) => handleOptionChange('expiryDate', e.target.value)}
                />
              </div>
            </div>
            
            <div className="option-card">
              <h3 className="option-title">
                <FaArchive className="option-icon" /> {t('Storage Options')}
              </h3>
              <div className="option-group">
                <label className="checkbox-label">
                  <input 
                    type="checkbox" 
                    checked={generationOptions.archiveCertificates}
                    onChange={(e) => handleOptionChange('archiveCertificates', e.target.checked)}
                  />
                  {t('Archive certificates in system')}
                </label>
              </div>
            </div>
          </div>
          
          <div className="generation-summary">
            <h3 className="summary-title">{t('Generation Summary')}</h3>
            <ul className="summary-list">
              <li className="summary-item">
                <span className="summary-label">{t('Template')}:</span>
                <span className="summary-value">{selectedTemplate?.name}</span>
              </li>
              <li className="summary-item">
                <span className="summary-label">{t('Course')}:</span>
                <span className="summary-value">{selectedCourse?.title}</span>
              </li>
              <li className="summary-item">
                <span className="summary-label">{t('Recipients')}:</span>
                <span className="summary-value">{selectedStudents.length} {t('students')}</span>
              </li>
              <li className="summary-item">
                <span className="summary-label">{t('Delivery Method')}:</span>
                <span className="summary-value">{
                  generationOptions.deliveryMethod === 'email' ? t('Email') :
                  generationOptions.deliveryMethod === 'download' ? t('Download') :
                  t('Email and Download')
                }</span>
              </li>
              <li className="summary-item">
                <span className="summary-label">{t('QR Code Verification')}:</span>
                <span className="summary-value">{generationOptions.includeQrCode ? t('Yes') : t('No')}</span>
              </li>
              {generationOptions.expiryDate && (
                <li className="summary-item">
                  <span className="summary-label">{t('Expiry Date')}:</span>
                  <span className="summary-value">{formatDate(generationOptions.expiryDate)}</span>
                </li>
              )}
            </ul>
          </div>
          
          <div className="step-navigation">
            <button 
              className="btn btn-outline" 
              onClick={handlePreviousStep}
            >
              {t('Previous: Select Recipients')}
            </button>
            <button 
              className="btn btn-primary" 
              onClick={handleNextStep}
              disabled={isGenerating}
            >
              {isGenerating ? t('Generating...') : t('Generate Certificates')}
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Results */}
      {currentStep === 4 && generationResults && (
        <div className="step-content">
          <div className="generation-results">
            <FaCheck className="results-icon" />
            <h2 className="results-title">{t('Certificates Generated Successfully')}</h2>
            <p className="results-description">
              {t('{{count}} certificates have been generated for {{course}}', { 
                count: generationResults.successCount,
                course: generationResults.course
              })}
            </p>
            
            <div className="results-actions">
              <button className="btn btn-primary">
                <FaDownload className="icon" /> {t('Download All Certificates (ZIP)')}
              </button>
              <button className="btn btn-outline" onClick={resetGeneration}>
                <FaCertificate className="icon" /> {t('Generate More Certificates')}
              </button>
            </div>
          </div>
          
          <div className="generation-details">
            <h3 className="section-title">{t('Generation Details')}</h3>
            <div className="details-grid">
              <div className="details-item">
                <span className="details-label">{t('Total Generated')}:</span>
                <span className="details-value">{generationResults.totalGenerated}</span>
              </div>
              <div className="details-item">
                <span className="details-label">{t('Successful')}:</span>
                <span className="details-value">{generationResults.successCount}</span>
              </div>
              <div className="details-item">
                <span className="details-label">{t('Failed')}:</span>
                <span className="details-value">{generationResults.failedCount}</span>
              </div>
              <div className="details-item">
                <span className="details-label">{t('Generated At')}:</span>
                <span className="details-value">{formatDate(generationResults.generatedAt)}</span>
              </div>
            </div>
            
            <div className="recipients-table-container">
              <h3 className="section-title">{t('Certificate Details')}</h3>
              <table className="recipients-table">
                <thead>
                  <tr>
                    <th>{t('Student Name')}</th>
                    <th>{t('Certificate ID')}</th>
                    <th>{t('Status')}</th>
                    <th>{t('Actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {generationResults.certificateIds.map((cert, index) => (
                    <tr key={cert.certificateId}>
                      <td>{cert.studentName}</td>
                      <td>{cert.certificateId}</td>
                      <td>
                        <span className="status-badge valid">
                          {index < generationResults.successCount ? t('Generated') : t('Failed')}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button className="btn-icon" title={t('Download')}>
                            <FaDownload />
                          </button>
                          <button className="btn-icon" title={t('Email')}>
                            <FaEnvelope />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isGenerating && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-body">
              <div className="processing-state">
                <div className="spinner"></div>
                <p>{t('Generating certificates...')}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BulkCertificateGeneration;
