import React, { useState, useEffect, useRef } from 'react';
import { 
  Container, Card, Form, Button, Alert, 
  Spinner, Row, Col, Tabs, Tab, InputGroup
} from 'react-bootstrap';
import { SketchPicker } from 'react-color';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import './CertificateDesigner.css';

/**
 * Certificate Designer Component
 * 
 * Allows instructors to create and customize certificate templates
 */
const CertificateDesigner = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const certificateRef = useRef(null);
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [template, setTemplate] = useState({
    name: 'Custom Template',
    layout: 'landscape',
    backgroundColor: '#ffffff',
    borderColor: '#d4af37',
    borderStyle: 'double',
    borderWidth: 10,
    primaryColor: '#333333',
    secondaryColor: '#666666',
    accentColor: '#d4af37',
    fontFamily: 'Montserrat, sans-serif',
    logo: '',
    backgroundImage: '',
    showLogo: true,
    showSignature: true,
    showQRCode: true,
    showBorder: true,
    showWatermark: false,
    watermarkText: 'VERIFIED',
    customCSS: ''
  });
  
  const [certificate, setCertificate] = useState({
    title: 'Certificate of Completion',
    message: 'This is to certify that {{studentName}} has successfully completed the course {{courseName}}',
    issuerName: 'John Doe',
    issuerTitle: 'Course Instructor',
    signatureImage: '',
    expiryDays: 0
  });
  
  const [course, setCourse] = useState(null);
  const [previewData, setPreviewData] = useState({
    studentName: 'Jane Smith',
    courseName: 'Advanced Web Development',
    completionDate: new Date().toLocaleDateString(),
    certificateId: 'CF-20250101-ABC123'
  });
  
  const [showColorPicker, setShowColorPicker] = useState(null);
  
  // Load course data
  useEffect(() => {
    const loadCourse = async () => {
      try {
        setLoading(true);
        
        const response = await axios.get(`/api/courses/${courseId}`);
        setCourse(response.data);
        
        // Update preview data
        setPreviewData(prev => ({
          ...prev,
          courseName: response.data.title
        }));
        
        // Update certificate with course instructor
        if (response.data.instructor) {
          setCertificate(prev => ({
            ...prev,
            issuerName: `${response.data.instructor.firstName} ${response.data.instructor.lastName}`,
            issuerTitle: 'Course Instructor'
          }));
        }
        
        // Load existing certificate template if available
        if (response.data.certificateTemplate) {
          setTemplate(response.data.certificateTemplate);
        }
        
        // Load existing certificate settings if available
        if (response.data.certificateSettings) {
          setCertificate(response.data.certificateSettings);
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error loading course:', err);
        setError(err.response?.data?.message || 'Failed to load course');
        setLoading(false);
      }
    };
    
    if (courseId) {
      loadCourse();
    }
  }, [courseId]);
  
  // Handle template changes
  const handleTemplateChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setTemplate(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  // Handle certificate changes
  const handleCertificateChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setCertificate(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  // Handle color changes
  const handleColorChange = (color, field) => {
    setTemplate(prev => ({
      ...prev,
      [field]: color.hex
    }));
  };
  
  // Handle file uploads
  const handleFileUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await axios.post('/api/uploads', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (field === 'logo' || field === 'backgroundImage') {
        setTemplate(prev => ({
          ...prev,
          [field]: response.data.url
        }));
      } else if (field === 'signatureImage') {
        setCertificate(prev => ({
          ...prev,
          [field]: response.data.url
        }));
      }
    } catch (err) {
      console.error('Error uploading file:', err);
      setError(err.response?.data?.message || 'Failed to upload file');
    }
  };
  
  // Save template and certificate settings
  const saveSettings = async () => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');
      
      // Generate preview image
      const canvas = await html2canvas(certificateRef.current);
      const previewUrl = canvas.toDataURL('image/png');
      
      const response = await axios.put(`/api/courses/${courseId}/certificate-settings`, {
        template,
        certificate,
        previewUrl
      });
      
      setSuccess('Certificate settings saved successfully');
      setSaving(false);
    } catch (err) {
      console.error('Error saving certificate settings:', err);
      setError(err.response?.data?.message || 'Failed to save certificate settings');
      setSaving(false);
    }
  };
  
  // Generate PDF preview
  const generatePDF = async () => {
    try {
      const canvas = await html2canvas(certificateRef.current);
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF({
        orientation: template.layout,
        unit: 'mm',
        format: 'a4'
      });
      
      const width = pdf.internal.pageSize.getWidth();
      const height = pdf.internal.pageSize.getHeight();
      
      pdf.addImage(imgData, 'PNG', 0, 0, width, height);
      pdf.save(`${course?.title || 'Course'}_Certificate_Preview.pdf`);
    } catch (err) {
      console.error('Error generating PDF:', err);
      setError('Failed to generate PDF preview');
    }
  };
  
  // Parse template variables
  const parseTemplate = (text) => {
    if (!text) return '';
    
    return text
      .replace(/{{studentName}}/g, previewData.studentName)
      .replace(/{{courseName}}/g, previewData.courseName)
      .replace(/{{completionDate}}/g, previewData.completionDate)
      .replace(/{{certificateId}}/g, previewData.certificateId);
  };
  
  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-3">Loading certificate designer...</p>
      </Container>
    );
  }
  
  return (
    <Container fluid className="certificate-designer-container">
      <Row>
        <Col lg={8}>
          <div className="certificate-preview-container">
            <div className="certificate-controls mb-3">
              <Button 
                variant="primary" 
                onClick={saveSettings}
                disabled={saving}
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
                  'Save Certificate Settings'
                )}
              </Button>
              
              <Button 
                variant="outline-secondary" 
                onClick={generatePDF}
                className="ms-2"
              >
                <i className="fas fa-file-pdf me-2"></i>
                Download PDF Preview
              </Button>
            </div>
            
            {error && <Alert variant="danger">{error}</Alert>}
            {success && <Alert variant="success">{success}</Alert>}
            
            <div 
              className={`certificate-preview ${template.layout}`}
              style={{
                backgroundColor: template.backgroundColor,
                fontFamily: template.fontFamily,
                borderColor: template.showBorder ? template.borderColor : 'transparent',
                borderStyle: template.borderStyle,
                borderWidth: `${template.borderWidth}px`
              }}
              ref={certificateRef}
            >
              {template.backgroundImage && (
                <div 
                  className="certificate-background-image"
                  style={{ backgroundImage: `url(${template.backgroundImage})` }}
                ></div>
              )}
              
              {template.showWatermark && (
                <div 
                  className="certificate-watermark"
                  style={{ color: `${template.accentColor}20` }}
                >
                  {template.watermarkText}
                </div>
              )}
              
              <div className="certificate-content">
                {template.showLogo && template.logo && (
                  <div className="certificate-logo">
                    <img src={template.logo} alt="Logo" />
                  </div>
                )}
                
                <div 
                  className="certificate-title"
                  style={{ color: template.primaryColor }}
                >
                  {parseTemplate(certificate.title)}
                </div>
                
                <div 
                  className="certificate-message"
                  style={{ color: template.secondaryColor }}
                >
                  {parseTemplate(certificate.message)}
                </div>
                
                <div className="certificate-date" style={{ color: template.secondaryColor }}>
                  {previewData.completionDate}
                </div>
                
                {template.showSignature && (
                  <div className="certificate-signature">
                    {certificate.signatureImage ? (
                      <img src={certificate.signatureImage} alt="Signature" />
                    ) : (
                      <div className="signature-placeholder" style={{ borderColor: template.accentColor }}></div>
                    )}
                    <div className="issuer-name" style={{ color: template.primaryColor }}>
                      {certificate.issuerName}
                    </div>
                    <div className="issuer-title" style={{ color: template.secondaryColor }}>
                      {certificate.issuerTitle}
                    </div>
                  </div>
                )}
                
                {template.showQRCode && (
                  <div className="certificate-qr">
                    <div className="qr-placeholder" style={{ borderColor: template.accentColor }}></div>
                    <div className="certificate-id" style={{ color: template.secondaryColor }}>
                      ID: {previewData.certificateId}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Col>
        
        <Col lg={4}>
          <Card className="designer-controls">
            <Card.Header>
              <h3>Certificate Designer</h3>
            </Card.Header>
            
            <Card.Body>
              <Tabs defaultActiveKey="content" id="designer-tabs">
                <Tab eventKey="content" title="Content">
                  <div className="tab-content-container">
                    <Form.Group className="mb-3">
                      <Form.Label>Certificate Title</Form.Label>
                      <Form.Control
                        type="text"
                        name="title"
                        value={certificate.title}
                        onChange={handleCertificateChange}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Certificate Message</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        name="message"
                        value={certificate.message}
                        onChange={handleCertificateChange}
                      />
                      <Form.Text className="text-muted">
                        Use {{studentName}}, {{courseName}}, {{completionDate}} as placeholders
                      </Form.Text>
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Issuer Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="issuerName"
                        value={certificate.issuerName}
                        onChange={handleCertificateChange}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Issuer Title</Form.Label>
                      <Form.Control
                        type="text"
                        name="issuerTitle"
                        value={certificate.issuerTitle}
                        onChange={handleCertificateChange}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Signature Image</Form.Label>
                      <Form.Control
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, 'signatureImage')}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Certificate Expiry (days)</Form.Label>
                      <Form.Control
                        type="number"
                        name="expiryDays"
                        value={certificate.expiryDays}
                        onChange={handleCertificateChange}
                        min="0"
                      />
                      <Form.Text className="text-muted">
                        0 means no expiration
                      </Form.Text>
                    </Form.Group>
                  </div>
                </Tab>
                
                <Tab eventKey="design" title="Design">
                  <div className="tab-content-container">
                    <Form.Group className="mb-3">
                      <Form.Label>Template Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        value={template.name}
                        onChange={handleTemplateChange}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Layout</Form.Label>
                      <Form.Select
                        name="layout"
                        value={template.layout}
                        onChange={handleTemplateChange}
                      >
                        <option value="landscape">Landscape</option>
                        <option value="portrait">Portrait</option>
                      </Form.Select>
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Font Family</Form.Label>
                      <Form.Select
                        name="fontFamily"
                        value={template.fontFamily}
                        onChange={handleTemplateChange}
                      >
                        <option value="Montserrat, sans-serif">Montserrat</option>
                        <option value="'Times New Roman', serif">Times New Roman</option>
                        <option value="Georgia, serif">Georgia</option>
                        <option value="Arial, sans-serif">Arial</option>
                        <option value="'Playfair Display', serif">Playfair Display</option>
                        <option value="'Open Sans', sans-serif">Open Sans</option>
                      </Form.Select>
                    </Form.Group>
                    
                    <div className="color-pickers">
                      <Form.Group className="mb-3">
                        <Form.Label>Background Color</Form.Label>
                        <div 
                          className="color-preview"
                          style={{ backgroundColor: template.backgroundColor }}
                          onClick={() => setShowColorPicker('backgroundColor')}
                        ></div>
                        {showColorPicker === 'backgroundColor' && (
                          <div className="color-picker-popover">
                            <div 
                              className="color-picker-cover"
                              onClick={() => setShowColorPicker(null)}
                            ></div>
                            <SketchPicker
                              color={template.backgroundColor}
                              onChange={(color) => handleColorChange(color, 'backgroundColor')}
                            />
                          </div>
                        )}
                      </Form.Group>
                      
                      <Form.Group className="mb-3">
                        <Form.Label>Primary Color</Form.Label>
                        <div 
                          className="color-preview"
                          style={{ backgroundColor: template.primaryColor }}
                          onClick={() => setShowColorPicker('primaryColor')}
                        ></div>
                        {showColorPicker === 'primaryColor' && (
                          <div className="color-picker-popover">
                            <div 
                              className="color-picker-cover"
                              onClick={() => setShowColorPicker(null)}
                            ></div>
                            <SketchPicker
                              color={template.primaryColor}
                              onChange={(color) => handleColorChange(color, 'primaryColor')}
                            />
                          </div>
                        )}
                      </Form.Group>
                      
                      <Form.Group className="mb-3">
                        <Form.Label>Secondary Color</Form.Label>
                        <div 
                          className="color-preview"
                          style={{ backgroundColor: template.secondaryColor }}
                          onClick={() => setShowColorPicker('secondaryColor')}
                        ></div>
                        {showColorPicker === 'secondaryColor' && (
                          <div className="color-picker-popover">
                            <div 
                              className="color-picker-cover"
                              onClick={() => setShowColorPicker(null)}
                            ></div>
                            <SketchPicker
                              color={template.secondaryColor}
                              onChange={(color) => handleColorChange(color, 'secondaryColor')}
                            />
                          </div>
                        )}
                      </Form.Group>
                      
                      <Form.Group className="mb-3">
                        <Form.Label>Accent Color</Form.Label>
                        <div 
                          className="color-preview"
                          style={{ backgroundColor: template.accentColor }}
                          onClick={() => setShowColorPicker('accentColor')}
                        ></div>
                        {showColorPicker === 'accentColor' && (
                          <div className="color-picker-popover">
                            <div 
                              className="color-picker-cover"
                              onClick={() => setShowColorPicker(null)}
                            ></div>
                            <SketchPicker
                              color={template.accentColor}
                              onChange={(color) => handleColorChange(color, 'accentColor')}
                            />
                          </div>
                        )}
                      </Form.Group>
                    </div>
                  </div>
                </Tab>
                
                <Tab eventKey="elements" title="Elements">
                  <div className="tab-content-container">
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="switch"
                        id="show-border"
                        label="Show Border"
                        name="showBorder"
                        checked={template.showBorder}
                        onChange={handleTemplateChange}
                      />
                    </Form.Group>
                    
                    {template.showBorder && (
                      <>
                        <Form.Group className="mb-3">
                          <Form.Label>Border Color</Form.Label>
                          <div 
                            className="color-preview"
                            style={{ backgroundColor: template.borderColor }}
                            onClick={() => setShowColorPicker('borderColor')}
                          ></div>
                          {showColorPicker === 'borderColor' && (
                            <div className="color-picker-popover">
                              <div 
                                className="color-picker-cover"
                                onClick={() => setShowColorPicker(null)}
                              ></div>
                              <SketchPicker
                                color={template.borderColor}
                                onChange={(color) => handleColorChange(color, 'borderColor')}
                              />
                            </div>
                          )}
                        </Form.Group>
                        
                        <Form.Group className="mb-3">
                          <Form.Label>Border Style</Form.Label>
                          <Form.Select
                            name="borderStyle"
                            value={template.borderStyle}
                            onChange={handleTemplateChange}
                          >
                            <option value="solid">Solid</option>
                            <option value="dashed">Dashed</option>
                            <option value="dotted">Dotted</option>
                            <option value="double">Double</option>
                          </Form.Select>
                        </Form.Group>
                        
                        <Form.Group className="mb-3">
                          <Form.Label>Border Width (px)</Form.Label>
                          <Form.Control
                            type="number"
                            name="borderWidth"
                            value={template.borderWidth}
                            onChange={handleTemplateChange}
                            min="1"
                            max="20"
                          />
                        </Form.Group>
                      </>
                    )}
                    
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="switch"
                        id="show-logo"
                        label="Show Logo"
                        name="showLogo"
                        checked={template.showLogo}
                        onChange={handleTemplateChange}
                      />
                    </Form.Group>
                    
                    {template.showLogo && (
                      <Form.Group className="mb-3">
                        <Form.Label>Logo Image</Form.Label>
                        <Form.Control
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, 'logo')}
                        />
                      </Form.Group>
                    )}
                    
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="switch"
                        id="show-signature"
                        label="Show Signature"
                        name="showSignature"
                        checked={template.showSignature}
                        onChange={handleTemplateChange}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="switch"
                        id="show-qr-code"
                        label="Show QR Code"
                        name="showQRCode"
                        checked={template.showQRCode}
                        onChange={handleTemplateChange}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="switch"
                        id="show-watermark"
                        label="Show Watermark"
                        name="showWatermark"
                        checked={template.showWatermark}
                        onChange={handleTemplateChange}
                      />
                    </Form.Group>
                    
                    {template.showWatermark && (
                      <Form.Group className="mb-3">
                        <Form.Label>Watermark Text</Form.Label>
                        <Form.Control
                          type="text"
                          name="watermarkText"
                          value={template.watermarkText}
                          onChange={handleTemplateChange}
                        />
                      </Form.Group>
                    )}
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Background Image</Form.Label>
                      <Form.Control
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, 'backgroundImage')}
                      />
                    </Form.Group>
                  </div>
                </Tab>
                
                <Tab eventKey="preview" title="Preview Data">
                  <div className="tab-content-container">
                    <Form.Group className="mb-3">
                      <Form.Label>Student Name</Form.Label>
                      <Form.Control
                        type="text"
                        value={previewData.studentName}
                        onChange={(e) => setPreviewData(prev => ({ ...prev, studentName: e.target.value }))}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Course Name</Form.Label>
                      <Form.Control
                        type="text"
                        value={previewData.courseName}
                        onChange={(e) => setPreviewData(prev => ({ ...prev, courseName: e.target.value }))}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Completion Date</Form.Label>
                      <Form.Control
                        type="text"
                        value={previewData.completionDate}
                        onChange={(e) => setPreviewData(prev => ({ ...prev, completionDate: e.target.value }))}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Certificate ID</Form.Label>
                      <Form.Control
                        type="text"
                        value={previewData.certificateId}
                        onChange={(e) => setPreviewData(prev => ({ ...prev, certificateId: e.target.value }))}
                      />
                    </Form.Group>
                  </div>
                </Tab>
              </Tabs>
            </Card.Body>
            
            <Card.Footer>
              <Button 
                variant="primary" 
                onClick={saveSettings}
                disabled={saving}
                className="w-100"
              >
                {saving ? 'Saving...' : 'Save Certificate Settings'}
              </Button>
            </Card.Footer>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default CertificateDesigner;
