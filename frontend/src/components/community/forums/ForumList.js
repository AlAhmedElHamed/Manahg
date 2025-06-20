import React, {useState, useEffect, useCallback} from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, Button, Badge, Form, InputGroup } from 'react-bootstrap';
import { FaSearch, FaComments, FaEye, FaRegClock } from 'react-icons/fa';
import CommunityService from '../../../services/community.service';
import './ForumList.css';

const ForumList = () => {
  const { t } = useTranslation('courses');
  const [forums, setForums] = useState([]);
  const [filteredForums, setFilteredForums] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  // Fetch forums from API
  useEffect(() => {
    const fetchForums = async () => {
      try {
        const forumsData = await CommunityService.getForums();
        setForums(forumsData);
        setFilteredForums(forumsData);
      } catch (error) {
        console.error('Error fetching forums:', error);
      }
    };
    
    fetchForums();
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

