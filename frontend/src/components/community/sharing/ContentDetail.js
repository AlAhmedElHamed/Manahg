import React, {useState, useCallback} from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './ContentDetail.css';

const ContentDetail = () => {
  const { t } = useTranslation();
  const { contentId } = useParams();
  const [newCommentContent, setNewCommentContent] = useState('');
  const [showCommentForm, setShowCommentForm] = useState(false);

  // Mock data for a specific content item
  const mockContentDetails = {
    id: 1,
    title: 'Complete React Project Structure Guide',
    description: 'A comprehensive guide to organizing your React projects for scalability and maintainability.',
    type: 'article',
    content: `
      <h2>Introduction</h2>
      <p>When starting a new React project, one of the first decisions you'll need to make is how to structure your files and folders. A well-organized project structure can make your codebase more maintainable, scalable, and easier to navigate.</p>
      
      <p>In this guide, I'll share a project structure that has worked well for me in medium to large-scale React applications.</p>
      
      <h2>The Structure</h2>
      <pre><code>
src/
  ├── assets/            # Static assets like images, fonts, etc.
  ├── components/        # Reusable components
  │   ├── common/        # Very reusable components (buttons, inputs, etc.)
  │   ├── layout/        # Layout components (header, footer, etc.)
  │   └── feature/       # Feature-specific components
  ├── config/            # Configuration files
  ├── contexts/          # React context providers
  ├── hooks/             # Custom React hooks
  ├── pages/             # Components that represent pages/routes
  ├── services/          # API services, external integrations
  ├── styles/            # Global styles, themes, variables
  ├── utils/             # Utility functions
  ├── App.js             # Main App component
  └── index.js           # Entry point
      </code></pre>
      
      <h2>Components Organization</h2>
      <p>The components directory is further organized into subdirectories:</p>
      
      <ul>
        <li><strong>common/</strong>: These are highly reusable components that could potentially be extracted into a component library. Examples include buttons, form inputs, modals, etc.</li>
        <li><strong>layout/</strong>: Components that define the layout of your application, such as headers, footers, sidebars, etc.</li>
        <li><strong>feature/</strong>: Components that are specific to a feature or domain in your application. For example, if you have a dashboard feature, you might have a <code>feature/dashboard/</code> directory.</li>
      </ul>
      
      <h2>Feature-Based Organization</h2>
      <p>For larger applications, you might want to consider a feature-based organization, where each feature has its own directory containing all related components, hooks, services, etc.</p>
      
      <pre><code>
src/
  ├── features/
  │   ├── auth/
  │   │   ├── components/
  │   │   ├── hooks/
  │   │   ├── services/
  │   │   └── index.js
  │   ├── dashboard/
  │   │   ├── components/
  │   │   ├── hooks/
  │   │   ├── services/
  │   │   └── index.js
  │   └── ...
      </code></pre>
      
      <h2>Best Practices</h2>
      <ol>
        <li><strong>Keep components small and focused</strong>: Each component should do one thing well.</li>
        <li><strong>Use index.js files for cleaner imports</strong>: This allows you to import from the directory rather than specific files.</li>
        <li><strong>Co-locate related files</strong>: Keep related files (e.g., a component and its styles) close together.</li>
        <li><strong>Be consistent</strong>: Whatever structure you choose, be consistent with it throughout your project.</li>
      </ol>
      
      <h2>Conclusion</h2>
      <p>There's no one-size-fits-all approach to structuring React projects. The best structure depends on the size and complexity of your project, your team's preferences, and your specific requirements.</p>
      
      <p>The structure outlined in this guide is a good starting point, but don't be afraid to adapt it to your needs as your project evolves.</p>
    `,
    thumbnail: 'https://picsum.photos/800/400',
    author: {
      id: 101,
      name: 'John Doe',
      avatar: 'https://picsum.photos/50',
      role: 'Senior React Developer',
      bio: 'Frontend developer with 5+ years of experience in React and modern JavaScript.',
      joinDate: '2024-05-15T10:00:00'
    },
    createdAt: '2025-05-10T14:30:00',
    updatedAt: null,
    likes: 45,
    hasLiked: false,
    comments: [
      {
        id: 301,
        content: 'Great article! I\'ve been struggling with organizing my React projects, and this guide is exactly what I needed.',
        author: {
          id: 102,
          name: 'Sarah Johnson',
          avatar: 'https://picsum.photos/40'
        },
        createdAt: '2025-05-10T15:45:00',
        likes: 8
      },
      {
        id: 302,
        content: 'I would also recommend considering a monorepo structure for larger projects with multiple related apps.',
        author: {
          id: 103,
          name: 'Michael Chen',
          avatar: 'https://picsum.photos/40'
        },
        createdAt: '2025-05-10T16:30:00',
        likes: 5
      },
      {
        id: 303,
        content: 'Do you have any recommendations for state management in larger React applications?',
        author: {
          id: 104,
          name: 'Emily Rodriguez',
          avatar: 'https://picsum.photos/40'
        },
        createdAt: '2025-05-11T09:15:00',
        likes: 3
      }
    ],
    shares: 8,
    tags: ['react', 'project-structure', 'best-practices'],
    relatedContent: [
      {
        id: 2,
        title: 'JavaScript Array Methods Cheat Sheet',
        type: 'resource',
        thumbnail: 'https://picsum.photos/300/200'
      },
      {
        id: 6,
        title: 'React Hooks Diagram',
        type: 'resource',
        thumbnail: 'https://picsum.photos/300/200'
      },
      {
        id: 4,
        title: 'CSS Grid Layout Examples',
        type: 'code',
        thumbnail: 'https://picsum.photos/300/200'
      }
    ]
  };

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

  const handleSubmitComment = (e) => {
    e.preventDefault();
    if (newCommentContent.trim() === '') return;
    
    // Here you would normally send the comment to the server
    alert('Comment submitted: ' + newCommentContent);
    setNewCommentContent('');
    setShowCommentForm(false);
  };

  return (
    <div className="content-detail-container">
      <div className="content-detail-header">
        <div className="breadcrumb">
          <Link to="/community/sharing">{t('community.sharedContent')}</Link> / {t('community.contentDetail')}
        </div>
        <div className="content-type-badge">
          {getContentTypeIcon(mockContentDetails.type)} {t(`community.${mockContentDetails.type}`)}
        </div>
        <h1>{mockContentDetails.title}</h1>
        <div className="content-meta-info">
          <div className="author-info">
            <img src={mockContentDetails.author.avatar} alt={mockContentDetails.author.name} />
            <div>
              <span className="author-name">{mockContentDetails.author.name}</span>
              <span className="author-role">{mockContentDetails.author.role}</span>
            </div>
          </div>
          <div className="content-stats">
            <span className="stat">
              <i className="like-icon">👍</i> {mockContentDetails.likes}
            </span>
            <span className="stat">
              <i className="comment-icon">💬</i> {mockContentDetails.comments.length}
            </span>
            <span className="stat">
              <i className="share-icon">🔄</i> {mockContentDetails.shares}
            </span>
            <span className="publish-date">
              {t('community.publishedOn')} {formatDate(mockContentDetails.createdAt)}
            </span>
          </div>
        </div>
        <div className="content-tags">
          {mockContentDetails.tags.map(tag => (
            <span key={tag} className="tag">{tag}</span>
          ))}
        </div>
      </div>

      <div className="content-detail-body">
        <div className="content-main">
          {mockContentDetails.thumbnail && (
            <div className="content-thumbnail">
              <img src={mockContentDetails.thumbnail} alt={mockContentDetails.title} />
            </div>
          )}
          
          <div className="content-description">
            <p>{mockContentDetails.description}</p>
          </div>
          
          <div className="content-body" dangerouslySetInnerHTML={{ __html: mockContentDetails.content }}></div>
          
          <div className="content-actions">
            <button className={`action-btn like-btn ${mockContentDetails.hasLiked ? 'liked' : ''}`}>
              <i className="like-icon">👍</i> {mockContentDetails.hasLiked ? t('community.liked') : t('community.like')}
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
                  <div className="related-thumbnail">
                    <img src={item.thumbnail} alt={item.title} />
                    <span className="content-type-badge small">
                      {getContentTypeIcon(item.type)}
                    </span>
                  </div>
                  <div className="related-info">
                    <h4>{item.title}</h4>
                    <span className="content-type">{t(`community.${item.type}`)}</span>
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
