import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Container, Row, Col, Card, Nav, Tab, Button, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { 
  FaComments, FaEnvelope, FaUsers, FaQuestionCircle, 
  FaBullhorn, FaSearch, FaChartBar
} from 'react-icons/fa';
import axios from 'axios';
import './CommunityPage.css';

// Language selector component
const LanguageSelector = ({ variant }) => {
  const { i18n } = useTranslation();
  
  const changeLanguage = (event) => {
    i18n.changeLanguage(event.target.value);
  };
  
  return (
    <div className="language-selector">
      <select className="form-select" onChange={changeLanguage} value={i18n.language}>
        <option value="en">English</option>
        <option value="es">Spanish</option>
        <option value="fr">French</option>
      </select>
    </div>
  );
};

const CommunityPage = () => {
  const { t } = useTranslation(['common', 'community']);
  
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for community data
  const [recentActivity, setRecentActivity] = useState([]);
  const [trendingTopics, setTrendingTopics] = useState([]);
  const [popularGroups, setPopularGroups] = useState([]);
  const [topContributors, setTopContributors] = useState([]);
  
  // Fetch community data from API
  useEffect(() => {
    const fetchCommunityData = async () => {
      try {
        setLoading(true);
        
        // Fetch all required data in parallel
        const [activityResponse, topicsResponse, groupsResponse, contributorsResponse] = await Promise.all([
          axios.get('/api/community/activity'),
          axios.get('/api/community/trending-topics'),
          axios.get('/api/community/popular-groups'),
          axios.get('/api/community/top-contributors')
        ]);
        
        setRecentActivity(activityResponse.data);
        setTrendingTopics(topicsResponse.data);
        setPopularGroups(groupsResponse.data);
        setTopContributors(contributorsResponse.data);
        
        setLoading(false);
      } catch (err) {
        setError('Failed to load community data');
        setLoading(false);
        console.error('Error fetching community data:', err);
      }
    };
    
    fetchCommunityData();
  }, []);
  
  // Get icon for activity type
  const getActivityIcon = (type) => {
    switch (type) {
      case 'forum':
        return <FaComments className="activity-icon forum" />;
      case 'message':
        return <FaEnvelope className="activity-icon message" />;
      case 'group':
        return <FaUsers className="activity-icon group" />;
      case 'qa':
        return <FaQuestionCircle className="activity-icon qa" />;
      default:
        return <FaBullhorn className="activity-icon" />;
    }
  };
  
  // Show loading spinner while data is being fetched
  if (loading) {
    return (
      <Container fluid className="community-page d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
        <div className="text-center">
          <Spinner animation="border" role="status" variant="primary" />
          <p className="mt-3">Loading community data...</p>
        </div>
      </Container>
    );
  }
  
  // Show error message if data fetching failed
  if (error) {
    return (
      <Container fluid className="community-page">
        <Alert variant="danger">
          <Alert.Heading>Error loading community data</Alert.Heading>
          <p>{error}</p>
          <Button variant="outline-danger" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </Alert>
      </Container>
    );
  }
  
  return (
    <Container fluid className="community-page">
      <Row className="community-header">
        <Col>
          <h1>{t('community.communityTitle')}</h1>
          <p>{t('community.communityDescription')}</p>
        </Col>
        <Col xs="auto" className="d-flex align-items-center">
          <div className="search-box me-3">
            <input 
              type="text" 
              placeholder={t('community.searchPlaceholder')} 
              className="form-control"
            />
            <Button variant="primary">
              <FaSearch /> {t('community.searchCommunity')}
            </Button>
          </div>
          <LanguageSelector variant="dropdown" />
        </Col>
      </Row>
      
      <div className="community-navigation">
        <Tab.Container activeKey={activeTab} onSelect={setActiveTab}>
          <Row>
            <Col lg={3} md={4}>
              <Card className="nav-card">
                <Card.Body>
                  <Nav variant="pills" className="flex-column">
                    <Nav.Item>
                      <Nav.Link eventKey="overview" className="nav-link-custom">
                        <FaChartBar className="nav-icon" />
                        {t('community.overview')}
                      </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link eventKey="forums" className="nav-link-custom">
                        <FaComments className="nav-icon" />
                        {t('community.forums')}
                      </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link eventKey="messages" className="nav-link-custom">
                        <FaEnvelope className="nav-icon" />
                        {t('community.messages')}
                      </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link eventKey="groups" className="nav-link-custom">
                        <FaUsers className="nav-icon" />
                        {t('community.groups')}
                      </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link eventKey="qa" className="nav-link-custom">
                        <FaQuestionCircle className="nav-icon" />
                        {t('community.qaSection')}
                      </Nav.Link>
                    </Nav.Item>
                  </Nav>
                </Card.Body>
              </Card>
              
              <Card className="mt-4">
                <Card.Header>{t('community.topContributors')}</Card.Header>
                <Card.Body className="p-0">
                  <ul className="contributor-list">
                    {topContributors.map(contributor => (
                      <li key={contributor.id} className="contributor-item">
                        <Link to={contributor.link} className="contributor-link">
                          <img src={contributor.avatar} alt={contributor.name} className="contributor-avatar" />
                          <div className="contributor-info">
                            <h5>{contributor.name}</h5>
                            <p>{contributor.role}</p>
                            <div className="contributor-stats">
                              <span>{contributor.posts} posts</span>
                              <span>{contributor.likes} likes</span>
                            </div>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Card.Body>
              </Card>
            </Col>
            
            <Col lg={9} md={8}>
              <Tab.Content>
                <Tab.Pane eventKey="overview">
                  <Row>
                    <Col lg={8}>
                      <Card className="mb-4">
                        <Card.Header className="d-flex justify-content-between align-items-center">
                          <h3>{t('community.recentActivity')}</h3>
                          <Link to="/community/activity" className="btn btn-sm btn-outline-primary">
                            {t('community.viewAllActivity')}
                          </Link>
                        </Card.Header>
                        <Card.Body className="p-0">
                          <ul className="activity-list">
                            {recentActivity.map(activity => (
                              <li key={activity.id} className="activity-item">
                                <Link to={activity.link} className="activity-link">
                                  {getActivityIcon(activity.type)}
                                  <div className="activity-content">
                                    <h5>{activity.title}</h5>
                                    <div className="activity-meta">
                                      <span className="activity-user">{activity.user}</span>
                                      <span className="activity-time">{activity.time}</span>
                                    </div>
                                  </div>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </Card.Body>
                      </Card>
                    </Col>
                    
                    <Col lg={4}>
                      <Card className="mb-4">
                        <Card.Header>{t('community.trendingTopics')}</Card.Header>
                        <Card.Body className="p-0">
                          <ul className="trending-list">
                            {trendingTopics.map(topic => (
                              <li key={topic.id} className="trending-item">
                                <Link to={topic.link} className="trending-link">
                                  <h5>{topic.title}</h5>
                                  <div className="trending-meta">
                                    <span>{t('community.replies', { count: topic.replies })}</span>
                                    <span>{t('community.views', { count: topic.views })}</span>
                                  </div>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </Card.Body>
                      </Card>
                      
                      <Card>
                        <Card.Header>{t('community.popularGroups')}</Card.Header>
                        <Card.Body className="p-0">
                          <ul className="groups-list">
                            {popularGroups.map(group => (
                              <li key={group.id} className="group-item">
                                <Link to={group.link} className="group-link">
                                  <h5>{group.name}</h5>
                                  <div className="group-meta">
                                    <span>{group.members} members</span>
                                    <span>Activity: {group.activity}</span>
                                  </div>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
                </Tab.Pane>
                
                <Tab.Pane eventKey="forums">
                  <Card>
                    <Card.Body>
                      <h3>Forums content will be loaded here</h3>
                      <p>This section will display forum categories and recent topics.</p>
                    </Card.Body>
                  </Card>
                </Tab.Pane>
                
                <Tab.Pane eventKey="messages">
                  <Card>
                    <Card.Body>
                      <h3>Messages content will be loaded here</h3>
                      <p>This section will display your conversations.</p>
                    </Card.Body>
                  </Card>
                </Tab.Pane>
                
                <Tab.Pane eventKey="groups">
                  <Card>
                    <Card.Body>
                      <h3>Groups content will be loaded here</h3>
                      <p>This section will display your groups and recommended groups.</p>
                    </Card.Body>
                  </Card>
                </Tab.Pane>
                
                <Tab.Pane eventKey="qa">
                  <Card>
                    <Card.Body>
                      <h3>Q&A content will be loaded here</h3>
                      <p>This section will display questions and answers.</p>
                    </Card.Body>
                  </Card>
                </Tab.Pane>
              </Tab.Content>
            </Col>
          </Row>
        </Tab.Container>
      </div>
    </Container>
  );
};

export default CommunityPage;
