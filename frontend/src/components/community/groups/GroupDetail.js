import React, {useState, useCallback} from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './GroupDetail.css';

const GroupDetail = () => {
  const { t } = useTranslation();
  const { groupId } = useParams();
  const [activeTab, setActiveTab] = useState('discussions');
  const [newPostContent, setNewPostContent] = useState('');

  // Mock data for a specific group
  const mockGroupDetails = {
    id: 1,
    name: 'JavaScript Enthusiasts',
    description: 'A group for JavaScript developers to share knowledge, discuss best practices, and help each other with coding challenges. We welcome developers of all skill levels, from beginners to experts.',
    memberCount: 128,
    category: 'programming',
    tags: ['javascript', 'web development', 'frontend'],
    createdAt: '2025-01-15T10:00:00',
    lastActivity: '2025-05-10T14:30:00',
    coverImage: 'https://picsum.photos/1200/300',
    isPopular: true,
    isJoined: true,
    admin: {
      id: 101,
      name: 'John Doe',
      avatar: 'https://picsum.photos/50',
      role: 'Group Admin'
    },
    members: [
      {
        id: 102,
        name: 'Sarah Johnson',
        avatar: 'https://picsum.photos/50',
        role: 'Moderator',
        isOnline: true
      },
      {
        id: 103,
        name: 'Michael Chen',
        avatar: 'https://picsum.photos/50',
        role: 'Member',
        isOnline: false
      },
      {
        id: 104,
        name: 'Emily Rodriguez',
        avatar: 'https://picsum.photos/50',
        role: 'Member',
        isOnline: true
      },
      {
        id: 105,
        name: 'David Kim',
        avatar: 'https://picsum.photos/50',
        role: 'Member',
        isOnline: false
      }
    ],
    discussions: [
      {
        id: 201,
        title: 'Best practices for React hooks',
        content: 'I\'ve been using React hooks for a while now and wanted to share some best practices I\'ve learned...',
        author: {
          id: 102,
          name: 'Sarah Johnson',
          avatar: 'https://picsum.photos/50'
        },
        createdAt: '2025-05-09T09:15:00',
        commentCount: 12,
        likeCount: 24,
        isPinned: true
      },
      {
        id: 202,
        title: 'Understanding JavaScript Promises',
        content: 'Can someone explain how Promises work in JavaScript? I\'m having trouble understanding the concept...',
        author: {
          id: 104,
          name: 'Emily Rodriguez',
          avatar: 'https://picsum.photos/50'
        },
        createdAt: '2025-05-08T14:30:00',
        commentCount: 8,
        likeCount: 15,
        isPinned: false
      },
      {
        id: 203,
        title: 'TypeScript vs JavaScript - When to use which?',
        content: 'I\'m starting a new project and trying to decide between TypeScript and JavaScript...',
        author: {
          id: 103,
          name: 'Michael Chen',
          avatar: 'https://picsum.photos/50'
        },
        createdAt: '2025-05-07T11:45:00',
        commentCount: 20,
        likeCount: 32,
        isPinned: false
      }
    ],
    resources: [
      {
        id: 301,
        title: 'JavaScript: The Good Parts',
        type: 'book',
        link: 'https://example.com/js-good-parts',
        addedBy: 'John Doe',
        addedAt: '2025-04-15T10:30:00'
      },
      {
        id: 302,
        title: 'Modern JavaScript Tutorial',
        type: 'website',
        link: 'https://example.com/modern-js',
        addedBy: 'Sarah Johnson',
        addedAt: '2025-04-20T14:15:00'
      },
      {
        id: 303,
        title: 'JavaScript: Understanding the Weird Parts',
        type: 'video',
        link: 'https://example.com/js-weird-parts',
        addedBy: 'Michael Chen',
        addedAt: '2025-04-25T09:45:00'
      }
    ],
    events: [
      {
        id: 401,
        title: 'JavaScript Meetup',
        description: 'Monthly meetup to discuss JavaScript topics and network with other developers',
        date: '2025-05-20T18:00:00',
        location: 'Online',
        attendees: 45
      },
      {
        id: 402,
        title: 'React Workshop',
        description: 'Hands-on workshop to learn React fundamentals and build a small project',
        date: '2025-06-05T14:00:00',
        location: 'Online',
        attendees: 32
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

  const handleSubmitPost = (e) => {
    e.preventDefault();
    if (newPostContent.trim() === '') return;
    
    // Here you would normally send the post to the server
    alert('Post submitted: ' + newPostContent);
    setNewPostContent('');
  };

  return (
    <div className="group-detail-container">
      <div className="group-header" style={{ backgroundImage: `url(${mockGroupDetails.coverImage})` }}>
        <div className="group-header-content">
          <h1>{mockGroupDetails.name}</h1>
          <div className="group-meta-info">
            <span className="member-count">{t('community.members', { count: mockGroupDetails.memberCount })}</span>
            <span className="group-category">{mockGroupDetails.category}</span>
            <span className="last-activity">{t('community.lastActivity')}: {formatDate(mockGroupDetails.lastActivity)}</span>
          </div>
          <div className="group-tags">
            {mockGroupDetails.tags.map(tag => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
          <div className="group-actions">
            {mockGroupDetails.isJoined ? (
              <button className="leave-group-btn">{t('community.leaveGroup')}</button>
            ) : (
              <button className="join-group-btn">{t('community.joinGroup')}</button>
            )}
            <button className="invite-btn">{t('community.inviteMembers')}</button>
          </div>
        </div>
      </div>

      <div className="group-content">
        <div className="group-tabs">
          <button 
            className={`tab-btn ${activeTab === 'discussions' ? 'active' : ''}`}
            onClick={() => setActiveTab('discussions')}
          >
            {t('community.discussions')}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'members' ? 'active' : ''}`}
            onClick={() => setActiveTab('members')}
          >
            {t('community.members')}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'resources' ? 'active' : ''}`}
            onClick={() => setActiveTab('resources')}
          >
            {t('community.resources')}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'events' ? 'active' : ''}`}
            onClick={() => setActiveTab('events')}
          >
            {t('community.events')}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'about' ? 'active' : ''}`}
            onClick={() => setActiveTab('about')}
          >
            {t('community.about')}
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'discussions' && (
            <div className="discussions-tab">
              <div className="new-post-form">
                <h3>{t('community.startNewDiscussion')}</h3>
                <form onSubmit={handleSubmitPost}>
                  <textarea
                    placeholder={t('community.writeYourPost')}
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    rows={4}
                  ></textarea>
                  <div className="form-actions">
                    <button type="submit" className="submit-post-btn">
                      {t('community.postDiscussion')}
                    </button>
                  </div>
                </form>
              </div>

              <div className="discussions-list">
                <h3>{t('community.recentDiscussions')}</h3>
                {mockGroupDetails.discussions.map(discussion => (
                  <div key={discussion.id} className={`discussion-card ${discussion.isPinned ? 'pinned' : ''}`}>
                    {discussion.isPinned && (
                      <div className="pinned-badge">{t('community.pinned')}</div>
                    )}
                    <div className="discussion-author">
                      <img src={discussion.author.avatar} alt={discussion.author.name} />
                      <div className="author-info">
                        <span className="author-name">{discussion.author.name}</span>
                        <span className="post-date">{formatDate(discussion.createdAt)}</span>
                      </div>
                    </div>
                    <div className="discussion-content">
                      <h4>{discussion.title}</h4>
                      <p>{discussion.content}</p>
                    </div>
                    <div className="discussion-stats">
                      <span className="comment-count">
                        <i className="comment-icon">💬</i> {discussion.commentCount}
                      </span>
                      <span className="like-count">
                        <i className="like-icon">👍</i> {discussion.likeCount}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'members' && (
            <div className="members-tab">
              <div className="admin-section">
                <h3>{t('community.groupAdmin')}</h3>
                <div className="member-card admin-card">
                  <img src={mockGroupDetails.admin.avatar} alt={mockGroupDetails.admin.name} />
                  <div className="member-info">
                    <span className="member-name">{mockGroupDetails.admin.name}</span>
                    <span className="member-role">{mockGroupDetails.admin.role}</span>
                  </div>
                </div>
              </div>

              <div className="members-section">
                <h3>{t('community.groupMembers')}</h3>
                <div className="members-grid">
                  {mockGroupDetails.members.map(member => (
                    <div key={member.id} className="member-card">
                      <div className="member-avatar-container">
                        <img src={member.avatar} alt={member.name} />
                        {member.isOnline && <span className="online-indicator"></span>}
                      </div>
                      <div className="member-info">
                        <span className="member-name">{member.name}</span>
                        <span className="member-role">{member.role}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'resources' && (
            <div className="resources-tab">
              <div className="resources-header">
                <h3>{t('community.groupResources')}</h3>
                <button className="add-resource-btn">{t('community.addResource')}</button>
              </div>
              <div className="resources-list">
                {mockGroupDetails.resources.map(resource => (
                  <div key={resource.id} className="resource-card">
                    <div className="resource-icon">
                      {resource.type === 'book' && '📚'}
                      {resource.type === 'website' && '🌐'}
                      {resource.type === 'video' && '🎬'}
                    </div>
                    <div className="resource-info">
                      <h4>{resource.title}</h4>
                      <div className="resource-meta">
                        <span className="resource-type">{resource.type}</span>
                        <span className="resource-added-by">{t('community.addedBy')} {resource.addedBy}</span>
                        <span className="resource-date">{formatDate(resource.addedAt)}</span>
                      </div>
                    </div>
                    <a href={resource.link} target="_blank" rel="noopener noreferrer" className="resource-link-btn">
                      {t('community.view')}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'events' && (
            <div className="events-tab">
              <div className="events-header">
                <h3>{t('community.upcomingEvents')}</h3>
                <button className="create-event-btn">{t('community.createEvent')}</button>
              </div>
              <div className="events-list">
                {mockGroupDetails.events.map(event => (
                  <div key={event.id} className="event-card">
                    <div className="event-date-badge">
                      <span className="event-month">{new Date(event.date).toLocaleString('default', { month: 'short' })}</span>
                      <span className="event-day">{new Date(event.date).getDate()}</span>
                    </div>
                    <div className="event-info">
                      <h4>{event.title}</h4>
                      <p className="event-description">{event.description}</p>
                      <div className="event-meta">
                        <span className="event-time">
                          <i className="time-icon">🕒</i> 
                          {new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span className="event-location">
                          <i className="location-icon">📍</i> {event.location}
                        </span>
                        <span className="event-attendees">
                          <i className="attendees-icon">👥</i> {event.attendees} {t('community.attending')}
                        </span>
                      </div>
                    </div>
                    <button className="attend-event-btn">{t('community.attend')}</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="about-tab">
              <h3>{t('community.aboutGroup')}</h3>
              <div className="about-content">
                <p className="group-description">{mockGroupDetails.description}</p>
                <div className="group-creation-info">
                  <p>{t('community.createdOn')} {new Date(mockGroupDetails.createdAt).toLocaleDateString()}</p>
                  <p>{t('community.createdBy')} {mockGroupDetails.admin.name}</p>
                </div>
                <div className="group-rules">
                  <h4>{t('community.groupRules')}</h4>
                  <ol>
                    <li>{t('community.rule1')}</li>
                    <li>{t('community.rule2')}</li>
                    <li>{t('community.rule3')}</li>
                  </ol>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GroupDetail;
