import React from 'react';
import { 
  Card, Badge, Pagination, 
  Alert, Button 
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { format, formatDistanceToNow } from 'date-fns';
import './DiscussionList.css';

/**
 * Discussion List Component
 * 
 * Displays a list of discussions with pagination
 */
const DiscussionList = ({ discussions, pagination, onPageChange, courseId }) => {
  const navigate = useNavigate();
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return formatDistanceToNow(date, { addSuffix: true });
  };
  
  // Handle view discussion
  const handleViewDiscussion = (discussionId) => {
    navigate(`/courses/${courseId}/discussions/${discussionId}`);
  };
  
  // Render pagination
  const renderPagination = () => {
    const { currentPage, totalPages, hasNextPage, hasPrevPage } = pagination;
    
    if (totalPages <= 1) return null;
    
    const pages = [];
    
    // Previous button
    pages.push(
      <Pagination.Prev 
        key="prev" 
        onClick={() => onPageChange(currentPage - 1)}
        disabled={!hasPrevPage}
      />
    );
    
    // First page
    if (currentPage > 2) {
      pages.push(
        <Pagination.Item 
          key={1} 
          onClick={() => onPageChange(1)}
        >
          1
        </Pagination.Item>
      );
      
      if (currentPage > 3) {
        pages.push(<Pagination.Ellipsis key="ellipsis1" />);
      }
    }
    
    // Current page and adjacent pages
    for (let i = Math.max(1, currentPage - 1); i <= Math.min(totalPages, currentPage + 1); i++) {
      pages.push(
        <Pagination.Item 
          key={i} 
          active={i === currentPage}
          onClick={() => onPageChange(i)}
        >
          {i}
        </Pagination.Item>
      );
    }
    
    // Last page
    if (currentPage < totalPages - 1) {
      if (currentPage < totalPages - 2) {
        pages.push(<Pagination.Ellipsis key="ellipsis2" />);
      }
      
      pages.push(
        <Pagination.Item 
          key={totalPages} 
          onClick={() => onPageChange(totalPages)}
        >
          {totalPages}
        </Pagination.Item>
      );
    }
    
    // Next button
    pages.push(
      <Pagination.Next 
        key="next" 
        onClick={() => onPageChange(currentPage + 1)}
        disabled={!hasNextPage}
      />
    );
    
    return <Pagination>{pages}</Pagination>;
  };
  
  if (discussions.length === 0) {
    return (
      <Alert variant="info">
        No discussions found. Be the first to start a discussion!
      </Alert>
    );
  }
  
  return (
    <div className="discussion-list">
      {discussions.map(discussion => (
        <Card key={discussion._id} className="discussion-item mb-3">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-start">
              <div className="discussion-main">
                <h5 className="discussion-title" onClick={() => handleViewDiscussion(discussion._id)}>
                  {discussion.title}
                  {discussion.isAnnouncement && (
                    <Badge bg="danger" className="ms-2">Announcement</Badge>
                  )}
                  {discussion.isPinned && (
                    <Badge bg="warning" text="dark" className="ms-2">Pinned</Badge>
                  )}
                </h5>
                
                <p className="discussion-description">{discussion.description}</p>
                
                <div className="discussion-meta">
                  <span className="author">
                    <img 
                      src={discussion.createdBy.avatar || '/default-avatar.png'} 
                      alt={discussion.createdBy.name} 
                      className="avatar"
                    />
                    {discussion.createdBy.name}
                    {discussion.createdBy.roles.includes('instructor') && (
                      <Badge bg="primary" className="ms-1">Instructor</Badge>
                    )}
                  </span>
                  <span className="date">
                    {formatDate(discussion.createdAt)}
                  </span>
                </div>
                
                {discussion.tags && discussion.tags.length > 0 && (
                  <div className="discussion-tags mt-2">
                    {discussion.tags.map((tag, index) => (
                      <Badge 
                        key={index} 
                        bg="light" 
                        text="dark" 
                        className="me-1"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="discussion-stats text-center">
                <div className="stat-item">
                  <div className="stat-value">{discussion.postCount}</div>
                  <div className="stat-label">Posts</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">{discussion.viewCount}</div>
                  <div className="stat-label">Views</div>
                </div>
              </div>
            </div>
            
            <div className="discussion-actions mt-3">
              <Button 
                variant="outline-primary" 
                size="sm"
                onClick={() => handleViewDiscussion(discussion._id)}
              >
                View Discussion
              </Button>
            </div>
          </Card.Body>
        </Card>
      ))}
      
      <div className="d-flex justify-content-center mt-4">
        {renderPagination()}
      </div>
    </div>
  );
};

export default DiscussionList;
