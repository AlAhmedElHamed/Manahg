import React, {useState, useEffect, useCallback} from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, Button, Badge, Form, InputGroup } from 'react-bootstrap';
import { FaSearch, FaComments, FaEye, FaRegClock } from 'react-icons/fa';
import './ForumList.css';

// Mock data for forums - in a real app, this would come from an API
const mockForums = [
  {
    id: 1,
    title: 'Course Discussion',
    description: 'General discussion about course content and materials',
    totalTopics: 124,
    totalPosts: 1458,
    lastActivity: '2025-05-10T14:30:00',
    category: 'general',
    isPopular: true
  },
  {
    id: 2,
    title: 'Technical Support',
    description: 'Get help with technical issues related to the platform',
    totalTopics: 87,
    totalPosts: 643,
    lastActivity: '2025-05-11T09:15:00',
    category: 'support',
    isPopular: false
  },
  {
    id: 3,
    title: 'Study Groups',
    description: 'Find and join study groups for collaborative learning',
    totalTopics: 56,
    totalPosts: 312,
    lastActivity: '2025-05-09T18:45:00',
    category: 'collaboration',
    isPopular: true
  },
  {
    id: 4,
    title: 'Career Opportunities',
    description: 'Discuss job opportunities and career advancement',
    totalTopics: 42,
    totalPosts: 189,
    lastActivity: '2025-05-08T11:20:00',
    category: 'career',
    isPopular: false
  },
  {
    id: 5,
    title: 'Introductions',
    description: 'Introduce yourself to the community',
    totalTopics: 210,
    totalPosts: 532,
    lastActivity: '2025-05-11T16:05:00',
    category: 'general',
    isPopular: true
  },
  {
    id: 6,
    title: 'Course Feedback',
    description: 'Share your feedback about courses and instructors',
    totalTopics: 98,
    totalPosts: 427,
    lastActivity: '2025-05-10T20:30:00',
    category: 'feedback',
    isPopular: false
  }
];

const ForumList = () => {
  const { t } = useTranslation();
  const [forums, setForums] = useState([]);
  const [filteredForums, setFilteredForums] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  // Simulate API call to fetch forums
  useEffect(() => {
    // In a real app, this would be an API call
    setForums(mockForums);
    setFilteredForums(mockForums);
  }, []);
  
  // Filter forums based on search term and category
  useEffect(() => {
    let filtered = forums;
    
    if (searchTerm) {
      filtered = filtered.filter(forum => 
        forum.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        forum.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(forum => forum.category === selectedCategory);
    }
    
    setFilteredForums(filtered);
  }, [searchTerm, selectedCategory, forums]);
  
  // Format date to relative time (e.g., "2 hours ago")
  const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) {
      return t('community.justNow');
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return t('community.minutesAgo', { count: minutes });
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return t('community.hoursAgo', { count: hours });
    } else {
      const days = Math.floor(diffInSeconds / 86400);
      return t('community.daysAgo', { count: days });
    }
  };
  
  return (
    <div className="forum-list-container">
      <div className="forum-header">
        <h2>{t('community.forums')}</h2>
        <p>{t('community.forumsDescription')}</p>
      </div>
      
      <div className="forum-actions">
        <div className="search-and-filter">
          <InputGroup className="mb-3">
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              placeholder={t('community.searchForums')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
          
          <Form.Select 
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="category-filter"
          >
            <option value="all">{t('community.allCategories')}</option>
            <option value="general">{t('community.general')}</option>
            <option value="support">{t('community.support')}</option>
            <option value="collaboration">{t('community.collaboration')}</option>
            <option value="career">{t('community.career')}</option>
            <option value="feedback">{t('community.feedback')}</option>
          </Form.Select>
        </div>
        
        <Button variant="primary" as={Link} to="/community/forums/new">
          {t('community.createNewForum')}
        </Button>
      </div>
      
      <div className="forums-grid">
        {filteredForums.length > 0 ? (
          filteredForums.map(forum => (
            <Card key={forum.id} className="forum-card">
              <Card.Body>
                <div className="forum-card-header">
                  <Card.Title>
                    <Link to={`/community/forums/${forum.id}`}>{forum.title}</Link>
                    {forum.isPopular && (
                      <Badge bg="danger" className="popular-badge">
                        {t('community.popular')}
                      </Badge>
                    )}
                  </Card.Title>
                </div>
                <Card.Text>{forum.description}</Card.Text>
                <div className="forum-stats">
                  <div className="stat">
                    <FaComments className="stat-icon" />
                    <span>{t('community.topics', { count: forum.totalTopics })}</span>
                  </div>
                  <div className="stat">
                    <FaEye className="stat-icon" />
                    <span>{t('community.posts', { count: forum.totalPosts })}</span>
                  </div>
                  <div className="stat">
                    <FaRegClock className="stat-icon" />
                    <span>{t('community.lastActivity')}: {formatRelativeTime(forum.lastActivity)}</span>
                  </div>
                </div>
              </Card.Body>
              <Card.Footer>
                <Badge bg="secondary" className="category-badge">
                  {t(`community.${forum.category}`)}
                </Badge>
              </Card.Footer>
            </Card>
          ))
        ) : (
          <div className="no-forums">
            <p>{t('community.noForumsFound')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForumList;
