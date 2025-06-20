import React, {useState, useEffect, useCallback} from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import './ContentDetail.css';

const ContentDetail = () => {
  const { t } = useTranslation('courses');
  const { contentId } = useParams();
  const [contentDetails, setContentDetails] = useState(null);
  const [newCommentContent, setNewCommentContent] = useState('');
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch content details from API
  useEffect(() => {
    const fetchContentDetails = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`/api/community/sharing/content/${contentId}`);
        setContentDetails(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching content details:', err);
        setError(err.message || 'Failed to load content details');
        setLoading(false);
      }
    };
    
    fetchContentDetails();
  }, [contentId]);

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return t('community.today');
    } else if (diffDays === 1) {
      return t('community.yesterday');
    } else if (diffDays < 7) {
      return t('community.daysAgo', { count: diffDays });
    } else {
      return date.toLocaleDateString();
    }
  };

  // Get icon for content type
  const getContentTypeIcon = (type) => {
    switch (type) {
      case 'article':
        return '📄';
      case 'video':
        return '🎬';
      case 'resource':
        return '📚';
      case 'code':
        return '💻';
      default:
        return '📄';
    }
  };

  // Handle like/unlike
  const handleLikeToggle = async () => {
    if (!contentDetails) return;
    
    try {
      const action = contentDetails.isLiked ? 'unlike' : 'like';
      await axios.post(`/api/community/sharing/content/${contentId}/${action}`);
      
      // Update content details with new like status
      setContentDetails(prev => ({
        ...prev,
        isLiked: !prev.isLiked,
        likeCount: prev.isLiked ? prev.likeCount - 1 : prev.likeCount + 1
      }));
    } catch (err) {
      console.error(`Error ${contentDetails.isLiked ? 'unliking' : 'liking'} content:`, err);
      setError(err.message || `Failed to ${contentDetails.isLiked ? 'unlike' : 'like'} content`);
    }
  };

  // Handle comment submission
  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newCommentContent.trim()) return;
    
    try {
      const response = await axios.post(`/api/community/sharing/content/${contentId}/comments`, {
        content: newCommentContent
      });
      
      // Update content details with new comment
      setContentDetails(prev => ({
        ...prev,
        comments: [...prev.comments, response.data]
      }));
      
      setNewCommentContent('');
      setShowCommentForm(false);
    } catch (err) {
      console.error('Error submitting comment:', err);
      setError(err.message || 'Failed to submit comment');
    }
  };

  if (loading) {
    return (
      <div className="content-detail-container loading-state">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="content-detail-container error-state">
        <div className="error-message">
          <h2>{t('common:errors.somethingWentWrong')}</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            {t('common:actions.tryAgain')}
          </button>
        </div>
      </div>
    );
  }
  
  if (!contentDetails) {
    return (
      <div className="content-detail-container not-found">
        <div className="not-found-message">
          <h2>{t('community.contentNotFound')}</h2>
          <Link to="/community/sharing">{t('common:actions.backToSharedContent')}</Link>
        </div>
      </div>
    );
  }
  
  return (
    <div className="content-detail-container">
      <div className="content-detail-header">
        <div className="breadcrumb">
          <Link to="/community/sharing">{t('community.sharedContent')}</Link> / {t('community.contentDetail')}
        </div>
        <div className="content-type-badge">
          {getContentTypeIcon(contentDetails.type)} {t(`community.${contentDetails.type}`)}
        </div>
        <h1>{contentDetails.title}</h1>
        <div className="content-meta-info">
          <div className="author-info">
            <img src={contentDetails.author.avatar} alt={contentDetails.author.name} />
            <div>
              <span className="author-name">{contentDetails.author.name}</span>
              <span className="author-role">{contentDetails.author.role}</span>
            </div>
          </div>
          <div className="content-stats">
            <span className="stat">
              <i className="like-icon">👍</i> {contentDetails.likeCount || 0}
            </span>
            <span className="stat">
              <i className="comment-icon">💬</i> {contentDetails.comments.length}
            </span>
            <span className="stat">
              <i className="share-icon">🔄</i> {contentDetails.shareCount || 0}
            </span>
            <span className="publish-date">
              {t('community.publishedOn')} {formatDate(contentDetails.createdAt)}
            </span>
          </div>
        </div>
        <div className="content-tags">
          {contentDetails.tags.map(tag => (
            <span key={tag} className="tag">{tag}</span>
          ))}
        </div>
      </div>

      <div className="content-detail-body">
        <div className="content-main">
          {contentDetails.thumbnail && (
            <div className="content-thumbnail">
              <img src={contentDetails.thumbnail} alt={contentDetails.title} />
            </div>
          )}
          
          <div className="content-description">
            <p>{contentDetails.description}</p>
          </div>
          
          <div className="content-body" dangerouslySetInnerHTML={{ __html: contentDetails.content }}></div>
          
          <div className="content-actions">
            <button className={`action-btn like-btn ${contentDetails.isLiked ? 'liked' : ''}`} onClick={handleLikeToggle}>
              <i className="like-icon">👍</i> {contentDetails.isLiked ? t('community.liked') : t('community.like')}
            </button>
            <button className="action-btn" onClick={() => setShowCommentForm(!showCommentForm)}>
              <i className="comment-icon">💬</i> {t('community.comment')}
            </button>
            <button className="action-btn">
              <i className="share-icon">🔄</i> {t('community.share')}
            </button>
            <button className="action-btn">
              <i className="bookmark-icon">🔖</i> {t('community.bookmark')}
            </button>
          </div>
          
          {showCommentForm && (
            <div className="comment-form">
              <h3>{t('community.leaveComment')}</h3>
              <form onSubmit={handleSubmitComment}>
                <textarea
                  placeholder={t('community.writeYourComment')}
                  value={newCommentContent}
                  onChange={(e) => setNewCommentContent(e.target.value)}
                  rows={4}
                ></textarea>
                <div className="form-actions">
                  <button type="button" className="cancel-btn" onClick={() => setShowCommentForm(false)}>
                    {t('community.cancel')}
                  </button>
                  <button type="submit" className="submit-btn">
                    {t('community.postComment')}
                  </button>
                </div>
              </form>
            </div>
          )}
          
          <div className="comments-section">
            <h3>{mockContentDetails.comments.length} {t('community.comments')}</h3>
            {mockContentDetails.comments.map(comment => (
              <div key={comment.id} className="comment">
                <div className="comment-author">
                  <img src={comment.author.avatar} alt={comment.author.name} />
                  <div>
                    <span className="author-name">{comment.author.name}</span>
                    <span className="comment-date">{formatDate(comment.createdAt)}</span>
                  </div>
                </div>
                <div className="comment-content">{comment.content}</div>
                <div className="comment-actions">
                  <button className="action-btn">
                    <i className="like-icon">👍</i> {comment.likes}
                  </button>
                  <button className="action-btn">
                    <i className="reply-icon">↩️</i> {t('community.reply')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="content-sidebar">
          <div className="author-card">
            <h3>{t('community.aboutAuthor')}</h3>
            <div className="author-profile">
              <img src={mockContentDetails.author.avatar} alt={mockContentDetails.author.name} />
              <div className="author-details">
                <h4>{mockContentDetails.author.name}</h4>
                <p className="author-role">{mockContentDetails.author.role}</p>
              </div>
            </div>
            <p className="author-bio">{mockContentDetails.author.bio}</p>
            <p className="author-joined">
              {t('community.joined')} {new Date(mockContentDetails.author.joinDate).toLocaleDateString()}
            </p>
            <button className="follow-author-btn">
              {t('community.followAuthor')}
            </button>
          </div>
          
          <div className="related-content">
            <h3>{t('community.relatedContent')}</h3>
            <div className="related-items">
              {mockContentDetails.relatedContent.map(item => (
                <Link to={`/community/sharing/${item.id}`} key={item.id} className="related-item">
                  <div className="related-item-thumbnail">
                    <img src={item.thumbnail} alt={item.title} />
                  </div>
                  <div className="related-item-info">
                    <h4>{item.title}</h4>
                    <span className="related-item-type">
                      {getContentTypeIcon(item.type)} {t(`community.${item.type}`)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContentDetail;
