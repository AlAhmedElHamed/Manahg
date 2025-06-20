import React, {useState, useEffect, useCallback} from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, Button, Badge, Form, InputGroup, Table, Pagination } from 'react-bootstrap';
import { FaSearch, FaUser, FaRegClock, FaComments, FaThumbsUp, FaPaperclip, FaTag, FaSort, FaSortAmountDown, FaSortAmountUp } from 'react-icons/fa';
import CommunityService from '../../../services/community.service';
import './ForumDetail.css';

const ForumDetail = () => {
  const { t } = useTranslation('courses');
  const { forumId } = useParams();
  const [forum, setForum] = useState(null);
  const [topics, setTopics] = useState([]);
  const [filteredTopics, setFilteredTopics] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('all');
  const [sortBy, setSortBy] = useState('lastReply');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const topicsPerPage = 10;
  
  // Fetch forum details and topics from API
  useEffect(() => {
    const fetchForumData = async () => {
      try {
        const forumData = await CommunityService.getForumById(forumId);
        setForum(forumData);
        
        const topicsData = await CommunityService.getTopics(forumId);
        setTopics(topicsData);
      } catch (error) {
        console.error('Error fetching forum data:', error);
      }
    };
    
    fetchForumData();
  }, [forumId]);
  
  // Filter and sort topics
  useEffect(() => {
    let filteredResults = [...topics];
    
    // Filter by search term
    if (searchTerm) {
      filteredResults = filteredResults.filter(topic => 
        topic.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Filter by tag
    if (selectedTag !== 'all') {
      filteredResults = filteredResults.filter(topic => 
        topic.tags.includes(selectedTag)
      );
    }
    
    // Sort topics
    filteredResults.sort((a, b) => {
      // Always show pinned topics first
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      
      // Then sort by the selected criteria
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      
      // Special handling for dates
      if (sortBy === 'createdAt' || sortBy === 'lastReply') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }
      
      if (sortDirection === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
    
    setFilteredTopics(filteredResults);
  }, [topics, searchTerm, selectedTag, sortBy, sortDirection]);
  
  // Format date to relative time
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
  
  // Handle sort change
  const handleSortChange = (column) => {
    if (sortBy === column) {
      // Toggle direction if clicking the same column
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // Set new column and default to descending
      setSortBy(column);
      setSortDirection('desc');
    }
  };
  
  // Get all unique tags from topics
  const getAllTags = () => {
    const tagsSet = new Set();
    topics.forEach(topic => {
      topic.tags.forEach(tag => tagsSet.add(tag));
    });
    return Array.from(tagsSet);
  };
  
  // Pagination
  const indexOfLastTopic = currentPage * topicsPerPage;
  const indexOfFirstTopic = indexOfLastTopic - topicsPerPage;
  const currentTopics = filteredTopics.slice(indexOfFirstTopic, indexOfLastTopic);
  const totalPages = Math.ceil(filteredTopics.length / topicsPerPage);
  
  // Generate pagination items
  const paginationItems = [];
  for (let number = 1; number <= totalPages; number++) {
    paginationItems.push(
      <Pagination.Item 
        key={number} 
        active={number === currentPage}
        onClick={() => setCurrentPage(number)}
      >
        {number}
      </Pagination.Item>
    );
  }
  
  if (!forum) {
    return <div className="loading">{t('community.loading')}</div>;
  }
  
  return (
    <div className="forum-detail-container">
      <div className="forum-detail-header">
        <div className="header-content">
          <h2>{forum.title}</h2>
          <p>{forum.description}</p>
          <div className="forum-stats">
            <div className="stat">
              <FaComments className="stat-icon" />
              <span>{t('community.topics', { count: forum.totalTopics })}</span>
            </div>
            <div className="stat">
              <FaRegClock className="stat-icon" />
              <span>{t('community.lastActivity')}: {formatRelativeTime(forum.lastActivity)}</span>
            </div>
          </div>
        </div>
        <div className="header-actions">
          <Button variant="primary" as={Link} to={`/community/forums/${forumId}/new-topic`}>
            {t('community.createNewTopic')}
          </Button>
        </div>
      </div>
      
      <div className="forum-filters">
        <div className="search-and-filter">
          <InputGroup>
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              placeholder={t('community.searchTopics')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
          
          <Form.Select 
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            className="tag-filter"
          >
            <option value="all">{t('community.allTags')}</option>
            {getAllTags().map(tag => (
              <option key={tag} value={tag}>{tag}</option>
            ))}
          </Form.Select>
        </div>
      </div>
      
      <div className="topics-table-container">
        <Table responsive hover className="topics-table">
          <thead>
            <tr>
              <th className="topic-title-col">{t('community.topic')}</th>
              <th className="author-col" onClick={() => handleSortChange('author')}>
                {t('community.author')}
                {sortBy === 'author' && (
                  <FaSort className={`sort-icon ${sortDirection}`} />
                )}
              </th>
              <th className="stats-col">{t('community.stats')}</th>
              <th className="last-reply-col" onClick={() => handleSortChange('lastReply')}>
                {t('community.lastReply')}
                {sortBy === 'lastReply' && (
                  sortDirection === 'desc' ? <FaSortAmountDown className="sort-icon" /> : <FaSortAmountUp className="sort-icon" />
                )}
              </th>
            </tr>
          </thead>
          <tbody>
            {currentTopics.length > 0 ? (
              currentTopics.map(topic => (
                <tr key={topic.id} className={`topic-row ${topic.isPinned ? 'pinned' : ''} ${topic.isAnnouncement ? 'announcement' : ''}`}>
                  <td className="topic-title-cell">
                    <div className="topic-title-wrapper">
                      {topic.isPinned && (
                        <Badge bg="primary" className="topic-badge pinned">
                          {t('community.pinned')}
                        </Badge>
                      )}
                      {topic.isAnnouncement && (
                        <Badge bg="danger" className="topic-badge announcement">
                          {t('community.announcement')}
                        </Badge>
                      )}
                      <Link to={`/community/forums/${forumId}/topics/${topic.id}`} className="topic-title">
                        {topic.title}
                      </Link>
                    </div>
                    <div className="topic-meta">
                      {topic.hasAttachments && (
                        <span className="attachment-indicator">
                          <FaPaperclip />
                        </span>
                      )}
                      <div className="topic-tags">
                        {topic.tags.map(tag => (
                          <Badge 
                            key={tag} 
                            bg="secondary" 
                            className="topic-tag"
                            onClick={() => setSelectedTag(tag)}
                          >
                            <FaTag className="tag-icon" /> {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </td>
                  <td className="author-cell">
                    <div className="author-info">
                      <img src={topic.author.avatar} alt={topic.author.name} className="author-avatar" />
                      <Link to={`/community/profile/${topic.author.id}`} className="author-name">
                        {topic.author.name}
                      </Link>
                    </div>
                    <div className="created-at">
                      {formatRelativeTime(topic.createdAt)}
                    </div>
                  </td>
                  <td className="stats-cell">
                    <div className="topic-stats">
                      <div className="stat">
                        <FaComments className="stat-icon" />
                        <span>{topic.replies}</span>
                      </div>
                      <div className="stat">
                        <FaThumbsUp className="stat-icon" />
                        <span>{topic.likes}</span>
                      </div>
                    </div>
                  </td>
                  <td className="last-reply-cell">
                    {formatRelativeTime(topic.lastReply)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="no-topics">
                  {t('community.noTopicsFound')}
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </div>
      
      {totalPages > 1 && (
        <div className="pagination-container">
          <Pagination>
            <Pagination.First onClick={() => setCurrentPage(1)} disabled={currentPage === 1} />
            <Pagination.Prev onClick={() => setCurrentPage(currentPage - 1)} disabled={currentPage === 1} />
            {paginationItems}
            <Pagination.Next onClick={() => setCurrentPage(currentPage + 1)} disabled={currentPage === totalPages} />
            <Pagination.Last onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} />
          </Pagination>
        </div>
      )}
    </div>
  );
};

export default ForumDetail;

