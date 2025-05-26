import React, {useState, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import { Container, Row, Col, Card, Nav, Tab, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { 
  FaComments, FaEnvelope, FaUsers, FaQuestionCircle, 
  FaBullhorn, FaSearch, FaChartBar
} from 'react-icons/fa';
import LanguageSelector from '../../components/common/LanguageSelector';
import './CommunityPage.css';

const CommunityPage = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('overview');
  
  // Mock data for recent activity
  const recentActivity = [
    {
      id: 1,
      type: 'forum',
      title: 'New topic in Course Discussion',
      user: 'Sarah Johnson',
      time: '2 hours ago',
      link: '/community/forums/1'
    },
    {
      id: 2,
      type: 'message',
      title: 'New message from Michael Brown',
      user: 'Michael Brown',
      time: '3 hours ago',
      link: '/community/messages/2'
    },
    {
      id: 3,
      type: 'group',
      title: 'New group created: Advanced JavaScript',
      user: 'David Wilson',
      time: '5 hours ago',
      link: '/community/groups/1'
    },
    {
      id: 4,
      type: 'qa',
      title: 'Your question was answered',
      user: 'Emily Davis',
      time: '1 day ago',
      link: '/community/qa/1'
    },
    {
      id: 5,
      type: 'forum',
      title: 'Your topic received a new reply',
      user: 'Robert Martinez',
      time: '1 day ago',
      link: '/community/forums/1/topics/3'
    }
  ];
  
  // Mock data for trending topics
  const trendingTopics = [
    {
      id: 1,
      title: 'How to approach the final project?',
      replies: 24,
      views: 156,
      link: '/community/forums/1/topics/1'
    },
    {
      id: 2,
      title: 'Study group for Module 3',
      replies: 12,
      views: 89,
      link: '/community/forums/1/topics/3'
    },
    {
      id: 3,
      title: 'Resources for advanced topics',
      replies: 31,
      views: 178,
      link: '/community/forums/1/topics/4'
    }
  ];
  
  // Mock data for popular groups
  const popularGroups = [
    {
      id: 1,
      name: 'JavaScript Enthusiasts',
      members: 45,
      activity: 'High',
      link: '/community/groups/1'
    },
    {
      id: 2,
      name: 'UI/UX Design Group',
      members: 32,
      activity: 'Medium',
      link: '/community/groups/2'
    },
    {
      id: 3,
      name: 'Data Science Club',
      members: 28,
      activity: 'High',
      link: '/community/groups/3'
    }
  ];
  
  // Mock data for top contributors
  const topContributors = [
    {
      id: 1,
      name: 'Sarah Johnson',
      role: 'Instructor',
      posts: 156,
      likes: 423,
      avatar: 'https://picsum.photos/40',
      link: '/community/profile/102'
    },
    {
      id: 2,
      name: 'Michael Brown',
      role: 'Student',
      posts: 89,
      likes: 217,
      avatar: 'https://picsum.photos/40',
      link: '/community/profile/103'
    },
    {
      id: 3,
      name: 'David Wilson',
      role: 'Teaching Assistant',
      posts: 112,
      likes: 345,
      avatar: 'https://picsum.photos/40',
      link: '/community/profile/104'
    }
  ];
  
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
  
  return (
    <Container className="community-page">
      <div className="community-header">
        <div className="header-content">
          <h1>{t('community.communityTitle')}</h1>
          <p>{t('community.communityDescription')}</p>
        </div>
        <div className="header-actions">
          <LanguageSelector variant="dropdown" />
        </div>
      </div>
      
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
                      <Nav.Link as={Link} to="/community/forums" className="nav-link-custom">
                        <FaComments className="nav-icon" />
                        {t('community.forums')}
                      </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link as={Link} to="/community/messages" className="nav-link-custom">
                        <FaEnvelope className="nav-icon" />
                        {t('community.messages')}
                      </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link as={Link} to="/community/groups" className="nav-link-custom">
                        <FaUsers className="nav-icon" />
                        {t('community.groups')}
                      </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link as={Link} to="/community/qa" className="nav-link-custom">
                        <FaQuestionCircle className="nav-icon" />
                        {t('community.qaSection')}
                      </Nav.Link>
                    </Nav.Item>
                  </Nav>
                  
                  <div className="search-community">
                    <h5>{t('community.searchCommunity')}</h5>
                    <div className="search-box">
                      <input 
                        type="text" 
                        placeholder={t('community.searchPlaceholder')} 
                        className="form-control"
                      />
                      <Button variant="primary" className="search-btn">
                        <FaSearch />
                      </Button>
                    </div>
                  </div>
                </Card.Body>
              </Card>
              
              <Card className="top-contributors-card">
                <Card.Header>{t('community.topContributors')}</Card.Header>
                <Card.Body>
                  <ul className="contributors-list">
                    {topContributors.map(contributor => (
                      <li key={contributor.id} className="contributor-item">
                        <Link to={contributor.link} className="contributor-link">
                          <img 
                            src={contributor.avatar} 
                            alt={contributor.name} 
                            className="contributor-avatar"
                          />
                          <div className="contributor-info">
                            <h6 className="contributor-name">{contributor.name}</h6>
                            <p className="contributor-role">{contributor.role}</p>
                          </div>
                          <div className="contributor-stats">
                            <span className="posts-count">{contributor.posts}</span>
                            <span className="likes-count">{contributor.likes}</span>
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
                      <Card className="recent-activity-card">
                        <Card.Header>{t('community.recentActivity')}</Card.Header>
                        <Card.Body>
                          <ul className="activity-list">
                            {recentActivity.map(activity => (
                              <li key={activity.id} className="activity-item">
                                <Link to={activity.link} className="activity-link">
                                  {getActivityIcon(activity.type)}
                                  <div className="activity-content">
                                    <h6 className="activity-title">{activity.title}</h6>
                                    <p className="activity-meta">
                                      <span className="activity-user">{activity.user}</span>
                                      <span className="activity-time">{activity.time}</span>
                                    </p>
                                  </div>
                                </Link>
                              </li>
                            ))}
                          </ul>
                          <div className="view-all-link">
                            <Link to="/community/activity">{t('community.viewAllActivity')}</Link>
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                    
                    <Col lg={4}>
                      <Card className="trending-topics-card">
                        <Card.Header>{t('community.trendingTopics')}</Card.Header>
                        <Card.Body>
                          <ul className="topics-list">
                            {trendingTopics.map(topic => (
                              <li key={topic.id} className="topic-item">
                                <Link to={topic.link} className="topic-link">
                                  <h6 className="topic-title">{topic.title}</h6>
                                  <div className="topic-stats">
                                    <span className="replies-count">
                                      {t('community.replies', { count: topic.replies })}
                                    </span>
                                    <span className="views-count">
                                      {t('community.views', { count: topic.views })}
                                    </span>
                                  </div>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </Card.Body>
                      </Card>
                      
                      <Card className="popular-groups-card">
                        <Card.Header>{t('community.popularGroups')}</Card.Header>
                        <Card.Body>
                          <ul className="groups-list">
                            {popularGroups.map(group => (
                              <li key={group.id} className="group-item">
                                <Link to={group.link} className="group-link">
                                  <h6 className="group-name">{group.name}</h6>
                                  <div className="group-stats">
                                    <span className="members-count">
                                      {t('community.members', { count: group.members })}
                                    </span>
                                    <span className={`activity-level ${group.activity.toLowerCase()}`}>
                                      {group.activity}
                                    </span>
                                  </div>
                                </Link>
                              </li>
                            ))}
                          </ul>
                          <div className="view-all-link">
                            <Link to="/community/groups">{t('community.viewAllGroups')}</Link>
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
                  
                  <Row>
                    <Col>
                      <Card className="community-cta-card">
                        <Card.Body>
                          <div className="cta-content">
                            <h4>{t('community.joinDiscussion')}</h4>
                            <p>{t('community.joinDiscussionText')}</p>
                            <div className="cta-buttons">
                              <Button as={Link} to="/community/forums" variant="primary">
                                {t('community.browseForum')}
                              </Button>
                              <Button as={Link} to="/community/groups" variant="outline-primary">
                                {t('community.findGroup')}
                              </Button>
                            </div>
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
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
