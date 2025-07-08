import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Tabs, Tab, InputGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faImages, 
  faFileAlt, 
  faCode, 
  faDownload, 
  faSearch,
  faCopy,
  faShareAlt,
  faFilter,
  faInfoCircle
} from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';
import AffiliateService from '../../services/affiliate.service';
import { useAuth } from '../../contexts/AuthContext';
import apiClient from '../../services/apiClient';
import './AffiliateMarketingMaterials.css';

/**
 * AffiliateMarketingMaterials component
 * 
 * Provides affiliates with marketing resources they can use to promote courses
 * 
 * @component
 * @returns {JSX.Element} The rendered AffiliateMarketingMaterials component
 */
const AffiliateMarketingMaterials = () => {
  const { t } = useTranslation('affiliate');
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('banners');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [courses, setCourses] = useState([]);
  const [materials, setMaterials] = useState({
    banners: [],
    textContent: [],
    embedCodes: []
  });

  // Fetch marketing materials from backend API
  useEffect(() => {
    const fetchMarketingMaterials = async () => {
      if (!user?.id) return;
      
      setLoading(true);
      setError(null);
      
      try {
        // Fetch available courses/products for affiliate marketing
        const coursesData = await AffiliateService.getPopularProducts();
        setCourses(coursesData || []);
        
        // Fetch marketing materials from backend
        const materialsResponse = await apiClient.get('/affiliate/marketing-materials', {
          params: { courseId: selectedCourse !== 'all' ? selectedCourse : undefined }
        });
        
        setMaterials(materialsResponse.data || {
          banners: [],
          textContent: [],
          embedCodes: []
        });
        
      } catch (err) {
        console.error('Error fetching marketing materials:', err);
        setError('Failed to load marketing materials. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchMarketingMaterials();
  }, [user?.id, selectedCourse]);
  
  if (loading) {
    return (
      <Container className="affiliate-marketing-materials">
        <div className="text-center py-5">
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
          </div>
          <p className="mt-2">Loading marketing materials...</p>
        </div>
      </Container>
    );
  }
  
  if (error) {
    return (
      <Container className="affiliate-marketing-materials">
        <div className="alert alert-danger" role="alert">
          <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
          {error}
        </div>
      </Container>
    );
  }
    
    // Mock marketing materials
    const mockBanners = [
      {
        id: 1,
        courseId: 1,
        title: 'React Banner - Horizontal',
        imageUrl: 'https://via.placeholder.com/600x200?text=React+Course+Banner',
        dimensions: '600x200',
        format: 'PNG',
        type: 'horizontal'
      },
      {
        id: 2,
        courseId: 1,
        title: 'React Banner - Vertical',
        imageUrl: 'https://via.placeholder.com/200x600?text=React+Course+Banner',
        dimensions: '200x600',
        format: 'PNG',
        type: 'vertical'
      },
      {
        id: 3,
        courseId: 2,
        title: 'JavaScript Banner - Horizontal',
        imageUrl: 'https://via.placeholder.com/600x200?text=JavaScript+Course+Banner',
        dimensions: '600x200',
        format: 'PNG',
        type: 'horizontal'
      },
      {
        id: 4,
        courseId: 3,
        title: 'MERN Stack Banner - Square',
        imageUrl: 'https://via.placeholder.com/400x400?text=MERN+Stack+Course',
        dimensions: '400x400',
        format: 'PNG',
        type: 'square'
      },
      {
        id: 5,
        courseId: 4,
        title: 'CSS Animations Banner - Horizontal',
        imageUrl: 'https://via.placeholder.com/600x200?text=CSS+Animations+Course',
        dimensions: '600x200',
        format: 'PNG',
        type: 'horizontal'
      }
    ];
    
    const mockTextContent = [
      {
        id: 1,
        courseId: 1,
        title: 'React Course - Email Template',
        content: 'Looking to master React? This comprehensive course covers everything from fundamentals to advanced patterns. Use my link to get 15% off: [AFFILIATE_LINK]',
        type: 'email'
      },
      {
        id: 2,
        courseId: 1,
        title: 'React Course - Social Media Post',
        content: 'Just started this amazing React course and already building cool projects! Check it out here: [AFFILIATE_LINK] #React #WebDevelopment #Coding',
        type: 'social'
      },
      {
        id: 3,
        courseId: 2,
        title: 'JavaScript Course - Blog Review',
        content: 'After completing the Advanced JavaScript Patterns course, I can confidently say it\'s the best resource for taking your JS skills to the next level. The instructor breaks down complex concepts into digestible lessons. [AFFILIATE_LINK]',
        type: 'blog'
      },
      {
        id: 4,
        courseId: 3,
        title: 'MERN Stack - Email Template',
        content: 'Want to build full-stack applications? This MERN Stack course teaches you MongoDB, Express, React, and Node.js from scratch. Join thousands of successful students: [AFFILIATE_LINK]',
        type: 'email'
      }
    ];
    
    const mockEmbedCodes = [
      {
        id: 1,
        courseId: 1,
        title: 'React Course - Responsive Widget',
        code: '<div class="cf-course-widget" data-course-id="react-intro" data-affiliate="[AFFILIATE_ID]"><script src="https://coursefunnels.com/widgets/course.js"></script></div>',
        type: 'widget'
      },
      {
        id: 2,
        courseId: 2,
        title: 'JavaScript Course - Sidebar Banner',
        code: '<a href="https://coursefunnels.com/js-advanced?ref=[AFFILIATE_ID]"><img src="https://coursefunnels.com/banners/js-advanced-sidebar.png" alt="Advanced JavaScript Course" width="300" height="250"></a>',
        type: 'banner'
      },
      {
        id: 3,
        courseId: 3,
        title: 'MERN Stack - Course Card',
        code: '<div class="cf-course-card" data-course-id="mern-stack" data-affiliate="[AFFILIATE_ID]" data-theme="dark"><script src="https://coursefunnels.com/widgets/card.js"></script></div>',
        type: 'card'
      }
    ];
    
    setMaterials({
      banners: mockBanners,
      textContent: mockTextContent,
      embedCodes: mockEmbedCodes
    });
  }, []);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleCourseChange = (e) => {
    setSelectedCourse(e.target.value);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
      .then(() => {
        // In a real app, you would show a toast notification
        console.log('Copied to clipboard');
      })
      .catch(err => {
        console.error('Failed to copy: ', err);
      });
  };

  // Filter materials based on search term and selected course
  const getFilteredMaterials = () => {
    let filteredItems = [];
    
    switch(activeTab) {
      case 'banners':
        filteredItems = materials.banners;
        break;
      case 'textContent':
        filteredItems = materials.textContent;
        break;
      case 'embedCodes':
        filteredItems = materials.embedCodes;
        break;
      default:
        filteredItems = materials.banners;
    }
    
    return filteredItems.filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCourse = selectedCourse === 'all' || item.courseId === parseInt(selectedCourse);
      
      return matchesSearch && matchesCourse;
    });
  };

  // Render banner items
  const renderBanners = () => {
    const filteredBanners = getFilteredMaterials();
    
    if (filteredBanners.length === 0) {
      return (
        <div className="text-center py-5">
          <p>{t('affiliate.marketingMaterials.noMaterialsFound', 'No marketing materials found matching your criteria')}</p>
        </div>
      );
    }
    
    return (
      <Row>
        {filteredBanners.map(banner => (
          <Col md={6} lg={4} key={banner.id} className="mb-4">
            <Card className="material-card h-100">
              <Card.Body>
                <h5 className="material-title">{banner.title}</h5>
                <div className="banner-preview">
                  <img src={banner.imageUrl} alt={banner.title} className="img-fluid" />
                </div>
                <div className="material-details">
                  <span className="material-meta">{banner.dimensions} • {banner.format}</span>
                </div>
              </Card.Body>
              <Card.Footer>
                <Row>
                  <Col>
                    <Button variant="primary" size="sm" className="w-100">
                      <FontAwesomeIcon icon={faDownload} className="me-2" />
                      {t('affiliate.marketingMaterials.download', 'Download')}
                    </Button>
                  </Col>
                  <Col>
                    <Button variant="outline-primary" size="sm" className="w-100">
                      <FontAwesomeIcon icon={faShareAlt} className="me-2" />
                      {t('affiliate.marketingMaterials.share', 'Share')}
                    </Button>
                  </Col>
                </Row>
              </Card.Footer>
            </Card>
          </Col>
        ))}
      </Row>
    );
  };

  // Render text content items
  const renderTextContent = () => {
    const filteredContent = getFilteredMaterials();
    
    if (filteredContent.length === 0) {
      return (
        <div className="text-center py-5">
          <p>{t('affiliate.marketingMaterials.noMaterialsFound', 'No marketing materials found matching your criteria')}</p>
        </div>
      );
    }
    
    return (
      <Row>
        {filteredContent.map(content => (
          <Col md={6} key={content.id} className="mb-4">
            <Card className="material-card h-100">
              <Card.Body>
                <h5 className="material-title">{content.title}</h5>
                <div className="text-content-preview">
                  <p>{content.content}</p>
                </div>
                <div className="material-details">
                  <span className="material-meta text-capitalize">{content.type}</span>
                </div>
              </Card.Body>
              <Card.Footer>
                <Button 
                  variant="primary" 
                  size="sm" 
                  className="w-100"
                  onClick={() => copyToClipboard(content.content)}
                >
                  <FontAwesomeIcon icon={faCopy} className="me-2" />
                  {t('affiliate.marketingMaterials.copyToClipboard', 'Copy to Clipboard')}
                </Button>
              </Card.Footer>
            </Card>
          </Col>
        ))}
      </Row>
    );
  };

  // Render embed code items
  const renderEmbedCodes = () => {
    const filteredCodes = getFilteredMaterials();
    
    if (filteredCodes.length === 0) {
      return (
        <div className="text-center py-5">
          <p>{t('affiliate.marketingMaterials.noMaterialsFound', 'No marketing materials found matching your criteria')}</p>
        </div>
      );
    }
    
    return (
      <Row>
        {filteredCodes.map(code => (
          <Col md={6} key={code.id} className="mb-4">
            <Card className="material-card h-100">
              <Card.Body>
                <h5 className="material-title">{code.title}</h5>
                <div className="code-preview">
                  <pre><code>{code.code}</code></pre>
                </div>
                <div className="material-details">
                  <span className="material-meta text-capitalize">{code.type}</span>
                </div>
              </Card.Body>
              <Card.Footer>
                <Button 
                  variant="primary" 
                  size="sm" 
                  className="w-100"
                  onClick={() => copyToClipboard(code.code)}
                >
                  <FontAwesomeIcon icon={faCopy} className="me-2" />
                  {t('affiliate.marketingMaterials.copyCode', 'Copy Code')}
                </Button>
              </Card.Footer>
            </Card>
          </Col>
        ))}
      </Row>
    );
  };

  return (
    <Container fluid className="affiliate-marketing-materials">
      <Row className="mb-4">
        <Col>
          <h2>{t('affiliate.marketingMaterials.title', 'Marketing Materials')}</h2>
          <p className="text-muted">{t('affiliate.marketingMaterials.subtitle', 'Access promotional resources to help you market courses effectively')}</p>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Form.Group>
            <div className="search-input-wrapper">
              <Form.Control
                type="text"
                placeholder={t('affiliate.marketingMaterials.searchPlaceholder', 'Search materials...')}
                value={searchTerm}
                onChange={handleSearch}
              />
              <FontAwesomeIcon icon={faSearch} className="search-icon" />
            </div>
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Select value={selectedCourse} onChange={handleCourseChange}>
            <option value="all">{t('affiliate.marketingMaterials.allCourses', 'All Courses')}</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>{course.name}</option>
            ))}
          </Form.Select>
        </Col>
      </Row>

      <Card className="shadow">
        <Card.Header>
          <Tabs
            activeKey={activeTab}
            onSelect={(k) => setActiveTab(k)}
            className="mb-3"
          >
            <Tab 
              eventKey="banners" 
              title={
                <span>
                  <FontAwesomeIcon icon={faImages} className="me-2" />
                  {t('affiliate.marketingMaterials.banners', 'Banners')}
                </span>
              } 
            />
            <Tab 
              eventKey="textContent" 
              title={
                <span>
                  <FontAwesomeIcon icon={faFileAlt} className="me-2" />
                  {t('affiliate.marketingMaterials.textContent', 'Text Content')}
                </span>
              } 
            />
            <Tab 
              eventKey="embedCodes" 
              title={
                <span>
                  <FontAwesomeIcon icon={faCode} className="me-2" />
                  {t('affiliate.marketingMaterials.embedCodes', 'Embed Codes')}
                </span>
              } 
            />
          </Tabs>
        </Card.Header>
        <Card.Body>
          {activeTab === 'banners' && renderBanners()}
          {activeTab === 'textContent' && renderTextContent()}
          {activeTab === 'embedCodes' && renderEmbedCodes()}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default AffiliateMarketingMaterials;
