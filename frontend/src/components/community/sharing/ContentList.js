import React, {useState, useCallback} from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './ContentList.css';

const ContentList = () => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');

  // Mock data for shared content
  const mockSharedContent = [
    {
      id: 1,
      title: 'Complete React Project Structure Guide',
      description: 'A comprehensive guide to organizing your React projects for scalability and maintainability.',
      type: 'article',
      thumbnail: 'https://picsum.photos/300/200',
      author: {
        id: 101,
        name: 'John Doe',
        avatar: 'https://picsum.photos/40'
      },
      createdAt: '2025-05-10T14:30:00',
      likes: 45,
      comments: 12,
      shares: 8,
      tags: ['react', 'project-structure', 'best-practices']
    },
    {
      id: 2,
      title: 'JavaScript Array Methods Cheat Sheet',
      description: 'A downloadable PDF with all the essential JavaScript array methods and examples.',
      type: 'resource',
      thumbnail: 'https://picsum.photos/300/200',
      author: {
        id: 102,
        name: 'Sarah Johnson',
        avatar: 'https://picsum.photos/40'
      },
      createdAt: '2025-05-09T10:15:00',
      likes: 67,
      comments: 5,
      shares: 23,
      tags: ['javascript', 'arrays', 'cheat-sheet']
    },
    {
      id: 3,
      title: 'Introduction to GraphQL',
      description: 'A beginner-friendly video tutorial on GraphQL basics and how to use it with React.',
      type: 'video',
      thumbnail: 'https://picsum.photos/300/200',
      duration: '18:45',
      author: {
        id: 103,
        name: 'Michael Chen',
        avatar: 'https://picsum.photos/40'
      },
      createdAt: '2025-05-08T16:45:00',
      likes: 32,
      comments: 9,
      shares: 6,
      tags: ['graphql', 'api', 'tutorial']
    },
    {
      id: 4,
      title: 'CSS Grid Layout Examples',
      description: 'A collection of practical CSS Grid layout examples with code snippets.',
      type: 'code',
      thumbnail: 'https://picsum.photos/300/200',
      author: {
        id: 104,
        name: 'Emily Rodriguez',
        avatar: 'https://picsum.photos/40'
      },
      createdAt: '2025-05-07T09:30:00',
      likes: 51,
      comments: 14,
      shares: 11,
      tags: ['css', 'grid', 'layout']
    },
    {
      id: 5,
      title: 'Node.js Performance Optimization Tips',
      description: 'Learn how to improve the performance of your Node.js applications with these practical tips.',
      type: 'article',
      thumbnail: 'https://picsum.photos/300/200',
      author: {
        id: 105,
        name: 'David Kim',
        avatar: 'https://picsum.photos/40'
      },
      createdAt: '2025-05-06T13:20:00',
      likes: 29,
      comments: 7,
      shares: 5,
      tags: ['node.js', 'performance', 'optimization']
    },
    {
      id: 6,
      title: 'React Hooks Diagram',
      description: 'A visual diagram explaining the React hooks lifecycle and relationships.',
      type: 'resource',
      thumbnail: 'https://picsum.photos/300/200',
      author: {
        id: 102,
        name: 'Sarah Johnson',
        avatar: 'https://picsum.photos/40'
      },
      createdAt: '2025-05-05T11:10:00',
      likes: 83,
      comments: 16,
      shares: 34,
      tags: ['react', 'hooks', 'diagram']
    }
  ];

  // Filter content based on search query and type
  const filteredContent = mockSharedContent.filter(content => {
    const matchesSearch = 
      content.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      content.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      content.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesType = typeFilter === 'all' || content.type === typeFilter;
    
    return matchesSearch && matchesType;
  });

  // Sort content based on selected sort option
  const sortedContent = [...filteredContent].sort((a, b) => {
    if (sortBy === 'recent') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    } else if (sortBy === 'popular') {
      return b.likes - a.likes;
    } else if (sortBy === 'mostShared') {
      return b.shares - a.shares;
    } else if (sortBy === 'mostCommented') {
      return b.comments - a.comments;
    }
    return 0;
  });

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

  return (
    <div className="content-list-container">
      <div className="content-list-header">
        <h1>{t('community.sharedContent')}</h1>
        <p>{t('community.sharedContentDescription')}</p>
      </div>

      <div className="content-list-actions">
        <div className="search-filter-container">
          <div className="search-box">
            <input
              type="text"
              placeholder={t('community.searchContentPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <i className="search-icon">🔍</i>
          </div>

          <div className="filter-options">
            <select 
              value={typeFilter} 
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label={t('community.filterByType')}
            >
              <option value="all">{t('community.allContentTypes')}</option>
              <option value="article">{t('community.articles')}</option>
              <option value="video">{t('community.videos')}</option>
              <option value="resource">{t('community.resources')}</option>
              <option value="code">{t('community.codeSnippets')}</option>
            </select>

            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              aria-label={t('community.sortBy')}
            >
              <option value="recent">{t('community.mostRecent')}</option>
              <option value="popular">{t('community.mostLiked')}</option>
              <option value="mostShared">{t('community.mostShared')}</option>
              <option value="mostCommented">{t('community.mostCommented')}</option>
            </select>
          </div>
        </div>

        <button className="share-content-btn">
          {t('community.shareContent')}
        </button>
      </div>

      {sortedContent.length === 0 ? (
        <div className="no-content-message">
          <p>{t('community.noContentFound')}</p>
        </div>
      ) : (
        <div className="content-grid">
          {sortedContent.map(content => (
            <Link to={`/community/sharing/${content.id}`} key={content.id} className="content-card">
              <div className="content-thumbnail">
                <img src={content.thumbnail} alt={content.title} />
                <span className="content-type-badge">
                  {getContentTypeIcon(content.type)} {t(`community.${content.type}`)}
                </span>
                {content.type === 'video' && (
                  <span className="video-duration">{content.duration}</span>
                )}
              </div>
              <div className="content-info">
                <h3 className="content-title">{content.title}</h3>
                <p className="content-description">{content.description}</p>
                <div className="content-meta">
                  <div className="content-author">
                    <img src={content.author.avatar} alt={content.author.name} />
                    <span>{content.author.name}</span>
                  </div>
                  <span className="content-date">{formatDate(content.createdAt)}</span>
                </div>
                <div className="content-stats">
                  <span className="stat">
                    <i className="like-icon">👍</i> {content.likes}
                  </span>
                  <span className="stat">
                    <i className="comment-icon">💬</i> {content.comments}
                  </span>
                  <span className="stat">
                    <i className="share-icon">🔄</i> {content.shares}
                  </span>
                </div>
                <div className="content-tags">
                  {content.tags.map(tag => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContentList;
