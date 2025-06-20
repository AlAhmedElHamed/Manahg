import React, {useState, useEffect, useCallback} from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import './GroupDetail.css';

const GroupDetail = () => {
  const { t } = useTranslation('courses');
  const { groupId } = useParams();
  const [activeTab, setActiveTab] = useState('discussions');
  const [newPostContent, setNewPostContent] = useState('');
  const [groupDetails, setGroupDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch group details from API
  useEffect(() => {
    const fetchGroupDetails = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`/api/community/groups/${groupId}`);
        setGroupDetails(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching group details:', err);
        setError(err.message || 'Failed to load group details');
        setLoading(false);
      }
    };
    
    fetchGroupDetails();
  }, [groupId]);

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

  // Handle join/leave group
  const handleJoinLeave = async () => {
    if (!groupDetails) return;
    
    try {
      const action = groupDetails.isMember ? 'leave' : 'join';
      await axios.post(`/api/community/groups/${groupId}/${action}`);
      
      // Update membership status
      setGroupDetails(prev => ({
        ...prev,
        isMember: !prev.isMember,
        memberCount: prev.isMember ? prev.memberCount - 1 : prev.memberCount + 1
      }));
    } catch (err) {
      console.error(`Error ${groupDetails.isMember ? 'leaving' : 'joining'} group:`, err);
      setError(err.message || `Failed to ${groupDetails.isMember ? 'leave' : 'join'} group`);
    }
  };

  // Handle post submission
  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;
    
    try {
      const response = await axios.post(`/api/community/groups/${groupId}/posts`, {
        content: newPostContent
      });
      
      // Update group details with new post
      setGroupDetails(prev => ({
        ...prev,
        discussions: [response.data, ...prev.discussions]
      }));
      
      setNewPostContent('');
    } catch (err) {
      console.error('Error submitting post:', err);
      setError(err.message || 'Failed to submit post');
    }
  };

  if (loading) {
    return (
      <div className="group-detail-container loading-state">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="group-detail-container error-state">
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
  
  if (!groupDetails) {
    return (
      <div className="group-detail-container not-found">
        <div className="not-found-message">
          <h2>{t('community.groupNotFound')}</h2>
          <Link to="/community/groups">{t('common:actions.backToGroups')}</Link>
        </div>
      </div>
    );
  }
  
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
                      {resource.type === 'document' && '📄'}
                      {resource.type === 'other' && '📁'}
                    </div>
                    <div className="resource-content">
                      <h4>{resource.title}</h4>
                      <p>{resource.description}</p>
                      <a href={resource.url} target="_blank" rel="noopener noreferrer" className="resource-link">
                        {t('community.viewResource')}
                      </a>
                    </div>
                    <div className="resource-meta">
                      <span className="resource-author">{t('community.addedBy')}: {resource.addedBy}</span>
                      <span className="resource-date">{formatDate(resource.addedAt)}</span>
                    </div>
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
                    <div className="event-date">
                      <div className="event-month">{new Date(event.date).toLocaleString('default', { month: 'short' })}</div>
                      <div className="event-day">{new Date(event.date).getDate()}</div>
                    </div>
                    <div className="event-content">
                      <h4>{event.title}</h4>
                      <p>{event.description}</p>
                      <div className="event-details">
                        <span className="event-time">
                          <i className="time-icon">🕒</i> {new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span className="event-location">
                          <i className="location-icon">📍</i> {event.location}
                        </span>
                      </div>
                    </div>
                    <div className="event-actions">
                      <button className="attend-btn">{t('community.attend')}</button>
                      <span className="attendee-count">{event.attendeeCount} {t('community.attending')}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="about-tab">
              <div className="about-section">
                <h3>{t('community.aboutGroup')}</h3>
                <p>{mockGroupDetails.description}</p>
              </div>
              <div className="rules-section">
                <h3>{t('community.groupRules')}</h3>
                <ul className="rules-list">
                  {mockGroupDetails.rules.map((rule, index) => (
                    <li key={index} className="rule-item">
                      <h4>{rule.title}</h4>
                      <p>{rule.description}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="creation-info">
                <p>{t('community.groupCreated')}: {formatDate(mockGroupDetails.createdAt)}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GroupDetail;
